const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const router = express.Router();
const db = require("../config/db");

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60);
    cb(null, `${Date.now()}-${base || "resume"}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error("Only .pdf, .doc, and .docx files are allowed."));
    }
    cb(null, true);
  },
});

// Helper: get seeker_id from user_id (defaults to seeker_id = 1 for demo/quick testing)
async function resolveSeekerId(userId) {
  if (!userId) return 1;
  const [rows] = await db.query("SELECT seeker_id FROM job_seekers WHERE user_id = ? LIMIT 1", [userId]);
  return rows.length ? rows[0].seeker_id : 1;
}

let assessmentResultsReady = false;
async function ensureAssessmentResultsTable() {
  if (assessmentResultsReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS assessment_results (
      result_id INT NOT NULL PRIMARY KEY,
      assessment_id INT NOT NULL,
      seeker_id INT NOT NULL,
      score INT NOT NULL,
      correct_count INT DEFAULT 0,
      total_questions INT DEFAULT 10,
      candidate_status VARCHAR(30) DEFAULT 'Completed',
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_assessment_seeker (assessment_id, seeker_id)
    )
  `);
  assessmentResultsReady = true;
}

let skillMonthsReady = false;
async function ensureCandidateSkillsSchema() {
  if (skillMonthsReady) return;
  const [cols] = await db.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'candidate_skills' AND COLUMN_NAME = 'experience_months'`
  );
  if (cols.length === 0) {
    await db.query("ALTER TABLE candidate_skills ADD COLUMN experience_months INT DEFAULT 0");
  }
  skillMonthsReady = true;
}

// GET /api/seeker/overview?user_id=1
router.get("/overview", async (req, res) => {
  try {
    await ensureAssessmentResultsTable();
    await ensureCandidateSkillsSchema();

    const userId = Number(req.query.user_id || 1);
    const seekerId = await resolveSeekerId(userId);

    const [[seeker]] = await db.query(
      `SELECT js.*, u.username, u.email, u.phone, u.profile_image
       FROM job_seekers js
       JOIN users u ON js.user_id = u.user_id
       WHERE js.seeker_id = ?`,
      [seekerId]
    );

    const [applications] = await db.query(
      `SELECT a.*, j.job_title, j.location, j.salary, j.job_type, c.company_name, r.resume_title
       FROM applications a
       JOIN jobs j ON a.job_id = j.job_id
       JOIN companies c ON j.company_id = c.company_id
       LEFT JOIN resumes r ON a.resume_id = r.resume_id
       WHERE a.seeker_id = ?
       ORDER BY a.applied_at DESC`,
      [seekerId]
    );

    const [savedJobs] = await db.query(
      `SELECT sj.*, j.job_title, j.location, j.salary, j.job_type, c.company_name
       FROM saved_jobs sj
       JOIN jobs j ON sj.job_id = j.job_id
       JOIN companies c ON j.company_id = c.company_id
       WHERE sj.seeker_id = ? AND sj.is_active = 1
       ORDER BY sj.saved_at DESC`,
      [seekerId]
    );

    const [resumes] = await db.query(
      "SELECT * FROM resumes WHERE seeker_id = ? ORDER BY is_default DESC, uploaded_at DESC",
      [seekerId]
    );

    const [skills] = await db.query(
      "SELECT * FROM candidate_skills WHERE seeker_id = ? ORDER BY skill_id DESC",
      [seekerId]
    );

    const [offers] = await db.query(
      `SELECT jo.*, a.job_id, j.job_title, c.company_name
       FROM job_offers jo
       JOIN applications a ON jo.application_id = a.application_id
       JOIN jobs j ON a.job_id = j.job_id
       JOIN companies c ON jo.company_id = c.company_id
       WHERE a.seeker_id = ?
       ORDER BY jo.created_at DESC`,
      [seekerId]
    );

    const [assessments] = await db.query(
      `SELECT DISTINCT ass.*, j.job_title, c.company_name,
              COALESCE(ar.candidate_status, 'Pending') AS candidate_status,
              ar.score AS score,
              ar.correct_count AS correct_count,
              ar.total_questions AS total_questions,
              ar.submitted_at AS submitted_at
       FROM assessments ass
       JOIN jobs j ON ass.job_id = j.job_id
       JOIN companies c ON j.company_id = c.company_id
       LEFT JOIN assessment_results ar ON ar.assessment_id = ass.assessment_id AND ar.seeker_id = ?
       ORDER BY ass.assessment_id DESC`,
      [seekerId]
    );

    const [notifications] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    res.json({
      seeker,
      applications,
      savedJobs,
      resumes,
      skills,
      offers,
      assessments,
      notifications,
    });
  } catch (error) {
    console.error("Seeker overview error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seeker/applications (Apply to a job)
router.post("/applications", async (req, res) => {
  try {
    const { user_id = 1, job_id, resume_id, cover_letter = "" } = req.body;
    const seekerId = await resolveSeekerId(user_id);

    let finalResumeId = resume_id ? Number(resume_id) : null;
    if (!finalResumeId) {
      const [resRows] = await db.query(
        "SELECT resume_id FROM resumes WHERE seeker_id = ? ORDER BY is_default DESC, uploaded_at DESC LIMIT 1",
        [seekerId]
      );
      finalResumeId = resRows.length ? resRows[0].resume_id : null;
    }

    const [[appIdRow]] = await db.query(
      "SELECT COALESCE(MAX(application_id), 0) + 1 AS nextId FROM applications"
    );
    const nextApplicationId = appIdRow.nextId;

    await db.query(
      `INSERT INTO applications (application_id, job_id, seeker_id, resume_id, cover_letter, application_status, applied_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'Applied', NOW(), NOW())`,
      [nextApplicationId, job_id, seekerId, finalResumeId, cover_letter]
    );

    res.status(201).json({
      message: "Application submitted!",
      application_id: nextApplicationId,
      resume_id: finalResumeId,
    });
  } catch (error) {
    console.error("Application submit error:", error);
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seeker/saved-jobs
router.post("/saved-jobs", async (req, res) => {
  try {
    const { user_id = 1, job_id, reminder_date = null, notes = "" } = req.body;
    const seekerId = await resolveSeekerId(user_id);

    const [[savedIdRow]] = await db.query(
      "SELECT COALESCE(MAX(saved_job_id), 0) + 1 AS nextId FROM saved_jobs"
    );
    const nextSavedId = savedIdRow.nextId;

    await db.query(
      `INSERT INTO saved_jobs (saved_job_id, seeker_id, job_id, saved_at, reminder_date, notes, is_active, created_at, updated_at)
       VALUES (?, ?, ?, NOW(), ?, ?, 1, NOW(), NOW())`,
      [nextSavedId, seekerId, job_id, reminder_date, notes]
    );

    res.status(201).json({ message: "Job saved!", saved_job_id: nextSavedId });
  } catch (error) {
    console.error("Save job error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/seeker/saved-jobs/:id
router.delete("/saved-jobs/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM saved_jobs WHERE saved_job_id = ?", [req.params.id]);
    res.json({ message: "Saved job removed." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seeker/resumes/upload (Upload resume file from Windows File Explorer)
router.post("/resumes/upload", (req, res) => {
  upload.any()(req, res, async (uploadErr) => {
    if (uploadErr) {
      console.error("Resume upload error:", uploadErr);
      return res.status(400).json({ message: uploadErr.message || "File upload failed." });
    }

    try {
      const uploadedFile = req.file || (Array.isArray(req.files) ? req.files[0] : null);
      if (!uploadedFile) {
        return res.status(400).json({ message: "Please select a .pdf, .doc, or .docx file." });
      }

      const {
        user_id = 1,
        seeker_id,
        resume_title = "",
        summary = "",
        experience = "",
        education = "",
        is_default = 0,
      } = req.body;

      const seekerId = seeker_id ? Number(seeker_id) : await resolveSeekerId(user_id);
      const isDefaultFlag =
        is_default === true || is_default === "true" || is_default === 1 || is_default === "1"
          ? 1
          : 0;

      if (isDefaultFlag) {
        await db.query("UPDATE resumes SET is_default = 0 WHERE seeker_id = ?", [seekerId]);
      }

      const [[resumeIdRow]] = await db.query(
        "SELECT COALESCE(MAX(resume_id), 0) + 1 AS nextId FROM resumes"
      );
      const nextResumeId = resumeIdRow.nextId;

      const finalTitle = (String(resume_title).trim() || uploadedFile.originalname).slice(0, 100);
      const filePath = `/uploads/${uploadedFile.filename}`;

      await db.query(
        `INSERT INTO resumes (resume_id, seeker_id, resume_title, file_path, summary, experience, education, is_default, uploaded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [nextResumeId, seekerId, finalTitle, filePath, summary, experience, education, isDefaultFlag]
      );

      const [[createdResume]] = await db.query(
        "SELECT * FROM resumes WHERE resume_id = ? LIMIT 1",
        [nextResumeId]
      );

      res.status(201).json({
        message: "Resume uploaded successfully!",
        resume: createdResume || {
          resume_id: nextResumeId,
          seeker_id: seekerId,
          resume_title: finalTitle,
          file_path: filePath,
          summary,
          experience,
          education,
          is_default: isDefaultFlag,
          uploaded_at: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("Resume DB insert error:", error);
      res.status(500).json({ message: error.message });
    }
  });
});

// POST /api/seeker/resumes
router.post("/resumes", async (req, res) => {
  try {
    const { user_id = 1, resume_title, file_path, summary = "", experience = "", education = "", is_default = 0 } = req.body;
    const seekerId = await resolveSeekerId(user_id);

    if (is_default) {
      await db.query("UPDATE resumes SET is_default = 0 WHERE seeker_id = ?", [seekerId]);
    }

    const [[resumeIdRow]] = await db.query(
      "SELECT COALESCE(MAX(resume_id), 0) + 1 AS nextId FROM resumes"
    );
    const nextResumeId = resumeIdRow.nextId;

    await db.query(
      `INSERT INTO resumes (resume_id, seeker_id, resume_title, file_path, summary, experience, education, is_default, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [nextResumeId, seekerId, String(resume_title || "Resume").slice(0, 100), file_path || "/uploads/resume.pdf", summary, experience, education, is_default ? 1 : 0]
    );

    res.status(201).json({ message: "Resume added!", resume_id: nextResumeId });
  } catch (error) {
    console.error("Resume add error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/seeker/resumes/:id
router.delete("/resumes/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM resumes WHERE resume_id = ?", [req.params.id]);
    res.json({ message: "Resume deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seeker/skills
router.post("/skills", async (req, res) => {
  try {
    await ensureCandidateSkillsSchema();
    const {
      user_id = 1,
      skill_name,
      proficiency_level = "Intermediate",
      years_experience = 0,
      experience_months = 0,
      years,
      months,
      certification = "",
      last_used = null,
    } = req.body;
    const seekerId = await resolveSeekerId(user_id);

    const rawYears = years ?? years_experience ?? 0;
    const parsedYears = Math.max(0, Math.floor(Number(rawYears) || 0));
    const parsedMonths = Math.min(
      11,
      Math.max(0, Math.floor(Number(months ?? experience_months ?? 0) || 0))
    );

    const [[skillIdRow]] = await db.query(
      "SELECT COALESCE(MAX(skill_id), 0) + 1 AS nextId FROM candidate_skills"
    );
    const nextSkillId = skillIdRow.nextId;

    await db.query(
      `INSERT INTO candidate_skills (skill_id, seeker_id, skill_name, proficiency_level, years_experience, experience_months, certification, last_used, verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
      [
        nextSkillId,
        seekerId,
        skill_name,
        proficiency_level,
        parsedYears,
        parsedMonths,
        certification,
        last_used || null,
      ]
    );

    res.status(201).json({
      message: "Skill added!",
      skill_id: nextSkillId,
      years_experience: parsedYears,
      experience_months: parsedMonths,
      verified: 1,
    });
  } catch (error) {
    console.error("Add skill error:", error);
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seeker/assessments/:id/submit
router.post("/assessments/:id/submit", async (req, res) => {
  try {
    await ensureAssessmentResultsTable();
    const assessmentId = Number(req.params.id);
    const {
      user_id = 1,
      seeker_id,
      score,
      correct_count = 0,
      total_questions = 10,
    } = req.body;

    if (!assessmentId || score === undefined || score === null) {
      return res.status(400).json({ message: "Assessment ID and score are required." });
    }

    const seekerId = seeker_id ? Number(seeker_id) : await resolveSeekerId(user_id);
    const numericScore = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));

    const [[idRow]] = await db.query(
      "SELECT COALESCE(MAX(result_id), 0) + 1 AS nextId FROM assessment_results"
    );
    const nextResultId = idRow.nextId;

    await db.query(
      `INSERT INTO assessment_results (result_id, assessment_id, seeker_id, score, correct_count, total_questions, candidate_status, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Completed', NOW())
       ON DUPLICATE KEY UPDATE
         score = VALUES(score),
         correct_count = VALUES(correct_count),
         total_questions = VALUES(total_questions),
         candidate_status = 'Completed',
         submitted_at = NOW()`,
      [
        nextResultId,
        assessmentId,
        seekerId,
        numericScore,
        Number(correct_count) || 0,
        Number(total_questions) || 10,
      ]
    );

    res.status(201).json({
      message: "Assessment submitted!",
      result: {
        assessment_id: assessmentId,
        seeker_id: seekerId,
        score: numericScore,
        correct_count: Number(correct_count) || 0,
        total_questions: Number(total_questions) || 10,
        candidate_status: "Completed",
      },
    });
  } catch (error) {
    console.error("Assessment submit error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/seeker/skills/:id
router.delete("/skills/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM candidate_skills WHERE skill_id = ?", [req.params.id]);
    res.json({ message: "Skill removed." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/seeker/offers/:id
router.patch("/offers/:id", async (req, res) => {
  try {
    const { offer_status } = req.body;
    await db.query("UPDATE job_offers SET offer_status = ? WHERE offer_id = ?", [offer_status, req.params.id]);
    res.json({ message: `Offer ${offer_status}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/seeker/notifications/read-all
router.patch("/notifications/read-all", async (req, res) => {
  try {
    const userId = Number(req.body.user_id || 1);
    await db.query("UPDATE notifications SET is_read = 1, read_at = NOW() WHERE user_id = ?", [userId]);
    res.json({ message: "All notifications marked as read." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;