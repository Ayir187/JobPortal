const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

function normalizeRole(role) {
  if (typeof role === "string" && role.trim().toLowerCase() === "recruiter") {
    return "Recruiter";
  }
  return "Job Seeker";
}

function formatPhone(phone) {
  if (!phone) return null;
  const trimmed = String(phone).trim();
  if (trimmed.length <= 15) return trimmed;
  const compact = trimmed.replace(/\s+/g, "");
  return compact.slice(0, 15);
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    const {
      role = "Job Seeker",
      first_name,
      last_name,
      username,
      email,
      phone,
      password,
    } = req.body;

    const cleanFirstName = (first_name || "").trim();
    const cleanLastName = (last_name || "").trim();
    const cleanUsername = (username || "").trim();
    const cleanEmail = (email || "").trim();
    const cleanPhone = formatPhone(phone);
    const normalizedRole = normalizeRole(role);

    if (!cleanUsername || !cleanEmail || !password || !cleanFirstName || !cleanLastName) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    const [existing] = await connection.query(
      "SELECT user_id FROM users WHERE email = ? OR username = ? LIMIT 1",
      [cleanEmail, cleanUsername]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: "Email or username already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await connection.beginTransaction();
    transactionStarted = true;

    const [[userIdRow]] = await connection.query(
      "SELECT COALESCE(MAX(user_id), 0) + 1 AS nextId FROM users FOR UPDATE"
    );
    const userId = userIdRow.nextId;

    await connection.query(
      `INSERT INTO users (user_id, username, email, password, phone, role, profile_image, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 'Active', NOW())`,
      [userId, cleanUsername, cleanEmail, hashedPassword, cleanPhone, normalizedRole]
    );

    let profileMeta = {};

    if (normalizedRole === "Recruiter") {
      const [[companyIdRow]] = await connection.query(
        "SELECT COALESCE(MAX(company_id), 0) + 1 AS nextId FROM companies FOR UPDATE"
      );
      const companyId = companyIdRow.nextId;

      const requestedCompanyName = (req.body.company_name || "").trim();
      const companyName = (
        requestedCompanyName || `${cleanFirstName} ${cleanLastName} Hiring`
      ).slice(0, 100);

      await connection.query(
        `INSERT INTO companies (
          company_id, company_name, email, phone, website, industry,
          company_size, address, company_description, created_at
        ) VALUES (?, ?, ?, ?, '', 'Technology', '10-50', '', ?, NOW())`,
        [
          companyId,
          companyName,
          cleanEmail.slice(0, 100),
          cleanPhone,
          `Recruitment workspace for ${cleanFirstName} ${cleanLastName}.`,
        ]
      );

      const [[recruiterIdRow]] = await connection.query(
        "SELECT COALESCE(MAX(recruiter_id), 0) + 1 AS nextId FROM recruiters FOR UPDATE"
      );
      const recruiterId = recruiterIdRow.nextId;

      await connection.query(
        `INSERT INTO recruiters (
          recruiter_id, user_id, company_id, first_name, last_name,
          designation, phone, email, experience_years, created_at
        ) VALUES (?, ?, ?, ?, ?, 'Recruiter', ?, ?, 0, NOW())`,
        [
          recruiterId,
          userId,
          companyId,
          cleanFirstName,
          cleanLastName,
          cleanPhone,
          cleanEmail.slice(0, 50),
        ]
      );
      profileMeta = {
        recruiter_id: recruiterId,
        company_id: companyId,
        company_name: companyName,
      };
    } else {
      const [[seekerIdRow]] = await connection.query(
        "SELECT COALESCE(MAX(seeker_id), 0) + 1 AS nextId FROM job_seekers FOR UPDATE"
      );
      const seekerId = seekerIdRow.nextId;

      await connection.query(
        `INSERT INTO job_seekers (seeker_id, user_id, first_name, last_name, experience_years)
         VALUES (?, ?, ?, ?, 0)`,
        [seekerId, userId, cleanFirstName, cleanLastName]
      );
      profileMeta = { seeker_id: seekerId };
    }

    await connection.commit();
    transactionStarted = false;

    const token = jwt.sign(
      { user_id: userId, role: normalizedRole, email: cleanEmail },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        user_id: userId,
        username: cleanUsername,
        email: cleanEmail,
        role: normalizedRole,
        first_name: cleanFirstName,
        last_name: cleanLastName,
        ...profileMeta,
      },
    });
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback().catch((rbErr) => {
        console.error("Rollback error:", rbErr);
      });
    }
    console.error("Register error:", error);
    res.status(400).json({ message: "Registration failed: " + error.message });
  } finally {
    connection.release();
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, username, identifier, password } = req.body;
    const loginIdentifier = (email || username || identifier || "").trim();

    if (!loginIdentifier || !password) {
      return res.status(400).json({ message: "Email/username and password are required." });
    }

    const [users] = await db.query(
      "SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1",
      [loginIdentifier, loginIdentifier]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const user = users[0];
    const storedPassword = user.password || "";
    const isMatch = storedPassword.startsWith("$2")
      ? await bcrypt.compare(password, storedPassword)
      : password === storedPassword;

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    let profileFields = {};
    if (normalizeRole(user.role) === "Recruiter") {
      const [recRows] = await db.query(
        "SELECT recruiter_id, company_id, first_name, last_name FROM recruiters WHERE user_id = ? LIMIT 1",
        [user.user_id]
      );
      if (recRows.length > 0) {
        profileFields = recRows[0];
      }
    } else {
      const [seekerRows] = await db.query(
        "SELECT seeker_id, first_name, last_name FROM job_seekers WHERE user_id = ? LIMIT 1",
        [user.user_id]
      );
      if (seekerRows.length > 0) {
        profileFields = seekerRows[0];
      }
    }

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        ...profileFields,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(400).json({ message: "Login failed: " + error.message });
  }
});

// PATCH /api/auth/change-password
router.patch("/change-password", async (req, res) => {
  try {
    const {
      user_id,
      currentPassword,
      newPassword,
      current_password,
      new_password,
    } = req.body;

    const uid = Number(user_id);
    const currentPwd = currentPassword ?? current_password ?? "";
    const newPwd = newPassword ?? new_password ?? "";

    if (!uid || !currentPwd || !newPwd) {
      return res.status(400).json({
        message: "User ID, current password, and new password are required.",
      });
    }

    if (String(newPwd).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters.",
      });
    }

    const [users] = await db.query(
      "SELECT user_id, password FROM users WHERE user_id = ? LIMIT 1",
      [uid]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User account not found." });
    }

    const user = users[0];
    const storedPassword = user.password || "";
    const isMatch = storedPassword.startsWith("$2")
      ? await bcrypt.compare(currentPwd, storedPassword)
      : currentPwd === storedPassword;

    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const hashedNewPassword = await bcrypt.hash(newPwd, 10);
    await db.query("UPDATE users SET password = ? WHERE user_id = ?", [
      hashedNewPassword,
      uid,
    ]);

    res.json({ message: "Password updated successfully!" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(400).json({ message: "Failed to update password: " + error.message });
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    const {
      identifier,
      email,
      username,
      phone,
      newPassword,
      new_password,
    } = req.body;

    const loginIdentifier = (identifier || email || username || "").trim();
    const inputPhone = (phone || "").trim();
    const nextPassword = newPassword ?? new_password ?? "";

    if (!loginIdentifier || !inputPhone || !nextPassword) {
      return res.status(400).json({
        message: "Email or username, registered phone number, and new password are required.",
      });
    }

    if (String(nextPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters.",
      });
    }

    const [users] = await db.query(
      "SELECT user_id, email, username, phone FROM users WHERE email = ? OR username = ? LIMIT 1",
      [loginIdentifier, loginIdentifier]
    );

    if (users.length === 0) {
      return res.status(400).json({
        message: "No account found matching that email/username and phone number.",
      });
    }

    const user = users[0];
    const normalizeDigits = (val) => String(val || "").replace(/\D/g, "");
    const storedDigits = normalizeDigits(user.phone);
    const inputDigits = normalizeDigits(inputPhone);

    const phoneMatches =
      (user.phone && user.phone.trim() === inputPhone) ||
      (storedDigits.length >= 6 &&
        inputDigits.length >= 6 &&
        (storedDigits === inputDigits ||
          storedDigits.endsWith(inputDigits) ||
          inputDigits.endsWith(storedDigits)));

    if (!phoneMatches) {
      return res.status(400).json({
        message: "Registered phone number does not match our records.",
      });
    }

    const hashedPassword = await bcrypt.hash(nextPassword, 10);
    await db.query("UPDATE users SET password = ? WHERE user_id = ?", [
      hashedPassword,
      user.user_id,
    ]);

    res.json({
      message: "Password reset successfully! You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(400).json({ message: "Failed to reset password: " + error.message });
  }
});

module.exports = router;
