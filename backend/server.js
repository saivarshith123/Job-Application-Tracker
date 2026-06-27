const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "job_tracker",
});

db.connect((err) => {
  if (err) {
    console.log("MySQL connection failed:", err.message);
  } else {
    console.log("MySQL connected successfully");
  }
});

app.get("/", (req, res) => {
  res.send("Job Tracker Backend is running");
});

/* =========================
   APPLIED JOBS
========================= */

app.get("/api/applied-jobs", (req, res) => {
  const sql = "SELECT * FROM applied_jobs ORDER BY id DESC";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.post("/api/applied-jobs", (req, res) => {
  const {
    company,
    position,
    location,
    type,
    date,
    status,
    followUp,
    contact,
    salary,
    link,
    notes,
  } = req.body;

  const sql = `
    INSERT INTO applied_jobs
    (company, position, location, type, date, status, followUp, contact, salary, link, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      company,
      position,
      location,
      type,
      date,
      status,
      followUp || null,
      contact,
      salary,
      link,
      notes,
    ],
    (err, result) => {
      if (err) {
        console.log("Insert applied job error:", err);
        return res.status(500).json(err);
      }

      res.json({
        id: result.insertId,
        company,
        position,
        location,
        type,
        date,
        status,
        followUp,
        contact,
        salary,
        link,
        notes,
      });
    }
  );
});

app.put("/api/applied-jobs/:id", (req, res) => {
  const {
    company,
    position,
    location,
    type,
    date,
    status,
    followUp,
    contact,
    salary,
    link,
    notes,
  } = req.body;

  const sql = `
    UPDATE applied_jobs
    SET company = ?,
        position = ?,
        location = ?,
        type = ?,
        date = ?,
        status = ?,
        followUp = ?,
        contact = ?,
        salary = ?,
        link = ?,
        notes = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      company,
      position,
      location,
      type,
      date,
      status,
      followUp || null,
      contact,
      salary,
      link,
      notes,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        console.log("Update applied job error:", err);
        return res.status(500).json(err);
      }

      res.json({
        message: "Applied job updated successfully",
        affectedRows: result.affectedRows,
      });
    }
  );
});

app.delete("/api/applied-jobs/:id", (req, res) => {
  const sql = "DELETE FROM applied_jobs WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.log("Delete applied job error:", err);
      return res.status(500).json(err);
    }

    res.json({
      message: "Applied job deleted successfully",
      affectedRows: result.affectedRows,
    });
  });
});

/* =========================
   PENDING JOBS
========================= */

app.get("/api/pending-jobs", (req, res) => {
  const sql = "SELECT * FROM pending_jobs ORDER BY id DESC";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.post("/api/pending-jobs", (req, res) => {
  const {
    company,
    position,
    location,
    type,
    deadline,
    salary,
    link,
    priority,
    notes,
  } = req.body;

  const sql = `
    INSERT INTO pending_jobs
    (company, position, location, type, deadline, salary, link, priority, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      company,
      position,
      location,
      type,
      deadline,
      salary,
      link,
      priority,
      notes,
    ],
    (err, result) => {
      if (err) {
        console.log("Insert pending job error:", err);
        return res.status(500).json(err);
      }

      res.json({
        id: result.insertId,
        company,
        position,
        location,
        type,
        deadline,
        salary,
        link,
        priority,
        notes,
      });
    }
  );
});

app.put("/api/pending-jobs/:id", (req, res) => {
  const {
    company,
    position,
    location,
    type,
    deadline,
    salary,
    link,
    priority,
    notes,
  } = req.body;

  const sql = `
    UPDATE pending_jobs
    SET company = ?,
        position = ?,
        location = ?,
        type = ?,
        deadline = ?,
        salary = ?,
        link = ?,
        priority = ?,
        notes = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      company,
      position,
      location,
      type,
      deadline,
      salary,
      link,
      priority,
      notes,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        console.log("Update pending job error:", err);
        return res.status(500).json(err);
      }

      res.json({
        message: "Pending job updated successfully",
        affectedRows: result.affectedRows,
      });
    }
  );
});

app.delete("/api/pending-jobs/:id", (req, res) => {
  const sql = "DELETE FROM pending_jobs WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.log("Delete pending job error:", err);
      return res.status(500).json(err);
    }

    res.json({
      message: "Pending job deleted successfully",
      affectedRows: result.affectedRows,
    });
  });
});

/* =========================
   MOVE PENDING TO APPLIED
========================= */

app.post("/api/pending-jobs/:id/mark-applied", (req, res) => {
  const pendingId = req.params.id;

  db.query("SELECT * FROM pending_jobs WHERE id = ?", [pendingId], (err, rows) => {
    if (err) {
      console.log("Find pending job error:", err);
      return res.status(500).json(err);
    }

    if (rows.length === 0) {
      return res.status(404).json({ message: "Pending job not found" });
    }

    const job = rows[0];

    const insertSql = `
      INSERT INTO applied_jobs
      (company, position, location, type, date, status, followUp, contact, salary, link, notes)
      VALUES (?, ?, ?, ?, CURDATE(), 'Applied', NULL, '', ?, ?, ?)
    `;

    db.query(
      insertSql,
      [
        job.company,
        job.position,
        job.location,
        job.type,
        job.salary,
        job.link,
        job.notes,
      ],
      (insertErr, insertResult) => {
        if (insertErr) {
          console.log("Move to applied insert error:", insertErr);
          return res.status(500).json(insertErr);
        }

        db.query("DELETE FROM pending_jobs WHERE id = ?", [pendingId], (deleteErr) => {
          if (deleteErr) {
            console.log("Move to applied delete error:", deleteErr);
            return res.status(500).json(deleteErr);
          }

          res.json({
            message: "Pending job moved to applied successfully",
            appliedId: insertResult.insertId,
          });
        });
      }
    );
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});