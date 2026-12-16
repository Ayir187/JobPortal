const express = require("express");
const router = express.Router();
const db = require("../config/db");

function normalizeWebsiteUrl(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function fetchAllCandidates() {
  const [seekers] = await db.query(
    `SELECT js.*, u.email, u.username, u.phone
     FROM job_seekers js
     JOIN users u ON js.user_id = u.user_id
     ORDER BY js.seeker_id DESC`
  );
  const [skills] = await db.query(
    "SELECT * FROM candidate_skills ORDER BY skill_id DESC"
  );
  const [resumes] = await db.query(
    "SELECT * FROM resumes ORDER BY is_default DESC, uploaded_at DESC"
  );

  const skillsBySeeker = new Map();
  for (const sk of skills) {
    if (!skillsBySeeker.has(sk.seeker_id)) skillsBySeeker.set(sk.seeker_id, []);
    skillsBySeeker.get(sk.seeker_id).push(sk);
  }

  const candidates = seekers.map((s) => ({
    ...s,
    skills: skillsBySeeker.get(s.seeker_id) || [],
  }));

  return { candidates, candidateSkills: skills, candidateResumes: resumes };
}

// GET /api/recruiter/overview?user_id=...&recruiter_id=...
router.get("/overview", async (req, res) => {
  try {
    const userId = req.query.user_id ? Number(req.query.user_id) : null;
    const recruiterIdParam = req.query.recruiter_id
      ? Number(req.query.recruiter_id)
      : null;

    let recruiterRows = [];
    if (userId) {
      const [rows] = await db.query(
        `SELECT r.*, u.username, COALESCE(u.email, r.email) AS email, u.phone AS user_phone,
                c.company_name, c.email AS company_email, c.phone AS company_phone,
                c.website, c.industry, c.company_size, c.address, c.company_description
         FROM recruiters r
         JOIN users u ON r.user_id = u.user_id
         JOIN companies c ON r.company_id = c.company_id
         WHERE r.user_id = ?
         LIMIT 1`,
        [userId]
      );
      recruiterRows = rows;
    } else {
      const targetRecruiterId = recruiterIdParam || 1;
      const [rows] = await db.query(
        `SELECT r.*, u.username, COALESCE(u.email, r.email) AS email, u.phone AS user_phone,
                c.company_name, c.email AS company_email, c.phone AS company_phone,
                c.website, c.industry, c.company_size, c.address, c.company_description
         FROM recruiters r
         LEFT JOIN users u ON r.user_id = u.user_id
         JOIN companies c ON r.company_id = c.company_id
         WHERE r.recruiter_id = ?
         LIMIT 1`,
        [targetRecruiterId]
      );
      recruiterRows = rows;
    }

    const { candidates, candidateSkills, candidateResumes } =
      await fetchAllCandidates();

    const recruiter = recruiterRows[0] || null;
    if (!recruiter) {
      return res.json({
        recruiter: null,
        jobs: [],
        applications: [],
        interviews: [],
        assessments: [],
        offers: [],
        candidates,
        candidateSkills,
        candidateResumes,
      });
    }

    const scopeRecruiterId = recruiter.recruiter_id;
    const scopeCompanyId = recruiter.company_id;

    const [jobs] = await db.query(
      `SELECT j.*, cat.category_name, c.company_name,
              (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.job_id) AS applicant_count
       FROM jobs j
       LEFT JOIN categories cat ON j.category_id = cat.category_id
       LEFT JOIN companies c ON j.company_id = c.company_id
       WHERE j.recruiter_id = ? OR j.company_id = ?
       ORDER BY j.job_id DESC`,
      [scopeRecruiterId, scopeCompanyId]
    );

    const [applications] = await db.query(
      `SELECT a.*, j.job_title, js.first_name, js.last_name, js.qualification, js.experience_years,
              u.email AS candidate_email, r.resume_title, r.file_path
       FROM applications a
       JOIN jobs j ON a.job_id = j.job_id
       JOIN job_seekers js ON a.seeker_id = js.seeker_id
       JOIN users u ON js.user_id = u.user_id
       LEFT JOIN resumes r ON a.resume_id = r.resume_id
       WHERE j.recruiter_id = ? OR j.company_id = ?
       ORDER BY a.applied_at DESC`,
      [scopeRecruiterId, scopeCompanyId]
    );

    const [interviews] = await db.query(
      `SELECT i.*, j.job_title, js.first_name, js.last_name
       FROM interviews i
       JOIN applications a ON i.application_id = a.application_id
       JOIN jobs j ON a.job_id = j.job_id
       JOIN job_seekers js ON a.seeker_id = js.seeker_id
       WHERE j.recruiter_id = ? OR j.company_id = ?
       ORDER BY i.interview_date DESC`,
      [scopeRecruiterId, scopeCompanyId]
    );

    const [assessments] = await db.query(
      `SELECT ass.*, j.job_title
       FROM assessments ass
       JOIN jobs j ON ass.job_id = j.job_id
       WHERE j.recruiter_id = ? OR j.company_id = ?
       ORDER BY ass.assessment_id DESC`,
      [scopeRecruiterId, scopeCompanyId]
    );

    const [offers] = await db.query(
      `SELECT jo.*, j.job_title, js.first_name, js.last_name
       FROM job_offers jo
       JOIN applications a ON jo.application_id = a.application_id
       JOIN jobs j ON a.job_id = j.job_id
       JOIN job_seekers js ON a.seeker_id = js.seeker_id
       WHERE j.recruiter_id = ? OR j.company_id = ?
       ORDER BY jo.created_at DESC`,
      [scopeRecruiterId, scopeCompanyId]
    );

    res.json({
      recruiter,
      jobs,
      applications,
      interviews,
      assessments,
      offers,
      candidates,
      candidateSkills,
      candidateResumes,
    });
  } catch (error) {
    console.error("Recruiter overview error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// POST /api/recruiter/jobs (Post a new job)
router.post("/jobs", async (req, res) => {
  try {
    const {
      company_id = 1,
      recruiter_id = 1,
      category_id = 1,
      job_title,
      job_description,
      location,
      salary,
      job_type = "Full Time",
    } = req.body;

    const [[jobIdRow]] = await db.query(
      "SELECT COALESCE(MAX(job_id), 0) + 1 AS nextId FROM jobs"
    );
    const nextJobId = jobIdRow.nextId;

    await db.query(
      `INSERT INTO jobs (job_id, company_id, recruiter_id, category_id, job_title, job_description, location, salary, job_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nextJobId, company_id, recruiter_id, category_id, job_title, job_description, location, salary, job_type]
    );

    res.status(201).json({ message: "Job posted successfully!", job_id: nextJobId });
  } catch (error) {
    console.error("Create job error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/recruiter/jobs/:id
router.delete("/jobs/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM jobs WHERE job_id = ?", [req.params.id]);
    res.json({ message: "Job deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/recruiter/applications/:id
router.patch("/applications/:id", async (req, res) => {
  try {
    const { application_status, recruiter_notes } = req.body;
    await db.query(
      "UPDATE applications SET application_status = COALESCE(?, application_status), recruiter_notes = COALESCE(?, recruiter_notes), updated_at = NOW() WHERE application_id = ?",
      [application_status || null, recruiter_notes ?? null, req.params.id]
    );
    res.json({ message: "Application updated." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/recruiter/interviews
router.post("/interviews", async (req, res) => {
  try {
    const { application_id, recruiter_id = 1, interview_date, interview_type, interview_mode, meeting_link = "" } = req.body;

    const [[idRow]] = await db.query(
      "SELECT COALESCE(MAX(interview_id), 0) + 1 AS nextId FROM interviews"
    );
    const nextInterviewId = idRow.nextId;

    await db.query(
      `INSERT INTO interviews (interview_id, application_id, recruiter_id, interview_date, interview_type, interview_mode, meeting_link, interview_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled')`,
      [nextInterviewId, application_id, recruiter_id, interview_date, interview_type, interview_mode, meeting_link]
    );
    res.status(201).json({ message: "Interview scheduled!", interview_id: nextInterviewId });
  } catch (error) {
    console.error("Schedule interview error:", error);
    res.status(500).json({ message: error.message });
  }
});

// POST /api/recruiter/offers
router.post("/offers", async (req, res) => {
  try {
    const { application_id, company_id = 1, recruiter_id = 1, offered_salary, joining_date, offer_expiry_date } = req.body;

    const [[idRow]] = await db.query(
      "SELECT COALESCE(MAX(offer_id), 0) + 1 AS nextId FROM job_offers"
    );
    const nextOfferId = idRow.nextId;

    await db.query(
      `INSERT INTO job_offers (offer_id, application_id, company_id, recruiter_id, offered_salary, joining_date, offer_expiry_date, offer_status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', NOW())`,
      [nextOfferId, application_id, company_id, recruiter_id, offered_salary, joining_date, offer_expiry_date]
    );
    res.status(201).json({ message: "Job offer sent!", offer_id: nextOfferId });
  } catch (error) {
    console.error("Send offer error:", error);
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/recruiter/company/:id
router.put("/company/:id", async (req, res) => {
  try {
    const { company_name, email, phone, website, industry, company_size, address, company_description } = req.body;
    const normalizedWebsite = normalizeWebsiteUrl(website);
    await db.query(
      `UPDATE companies
       SET company_name = ?, email = ?, phone = ?, website = ?, industry = ?, company_size = ?, address = ?, company_description = ?
       WHERE company_id = ?`,
      [company_name, email, phone, normalizedWebsite, industry, company_size, address, company_description, req.params.id]
    );
    res.json({ message: "Company profile updated!", website: normalizedWebsite });
  } catch (error) {
    console.error("Update company error:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
