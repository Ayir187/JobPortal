const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET /api/jobs
router.get("/", async (req, res) => {
  try {
    const { search = "", location = "", category_id = "", job_type = "" } = req.query;
    const conditions = [];
    const params = [];

    if (search.trim()) {
      conditions.push("(j.job_title LIKE ? OR c.company_name LIKE ?)");
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }
    if (location.trim()) {
      conditions.push("j.location LIKE ?");
      params.push(`%${location.trim()}%`);
    }
    if (category_id.trim()) {
      conditions.push("j.category_id = ?");
      params.push(Number(category_id));
    }
    if (job_type.trim()) {
      conditions.push("j.job_type = ?");
      params.push(job_type.trim());
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await db.query(
      `SELECT
         j.job_id,
         j.company_id,
         j.recruiter_id,
         j.category_id,
         j.job_title,
         j.job_description,
         j.location,
         j.salary,
         j.job_type,
         c.company_name,
         c.industry,
         cat.category_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.company_id
       LEFT JOIN categories cat ON j.category_id = cat.category_id
       ${whereClause}
       ORDER BY j.job_id DESC`,
      params
    );

    res.json({ jobs: rows });
  } catch (error) {
    console.error("Jobs fetch error:", error.message);
    res.status(500).json({ message: "Failed to fetch jobs." });
  }
});

// GET /api/jobs/categories
router.get("/categories", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT category_id, category_name, description, status FROM categories ORDER BY category_id ASC"
    );
    res.json({ categories: rows });
  } catch (error) {
    console.error("Categories fetch error:", error.message);
    res.status(500).json({ message: "Failed to fetch categories." });
  }
});

module.exports = router;