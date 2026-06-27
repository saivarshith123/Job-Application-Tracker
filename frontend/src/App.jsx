import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase, CalendarDays, Activity, Trophy, AlertTriangle,
  PlusCircle, Trash2, Edit, Save, X, Search, Download, CheckCircle,
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./App.css";

const API = "http://localhost:5000/api";


const emptyAppliedForm = {
  company: "",
  position: "",
  location: "",
  type: "Remote",
  date: "",
  status: "Applied",
  followUp: "",
  contact: "",
  salary: "",
  link: "",
  notes: "",
};

const emptyPendingForm = {
  company: "",
  position: "",
  location: "",
  type: "Remote",
  deadline: "",
  salary: "",
  link: "",
  priority: "Medium",
  notes: "",
};

export default function App() {
  const [tab, setTab] = useState("applied");
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  const [appliedForm, setAppliedForm] = useState(emptyAppliedForm);
  const [pendingForm, setPendingForm] = useState(emptyPendingForm);
  const [appliedEditId, setAppliedEditId] = useState(null);
  const [pendingEditId, setPendingEditId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadAppliedJobs();
    loadPendingJobs();
  }, []);

  const loadAppliedJobs = async () => {
    const res = await fetch(`${API}/applied-jobs`);
    const data = await res.json();
    setAppliedJobs(data);
  };

  const loadPendingJobs = async () => {
    const res = await fetch(`${API}/pending-jobs`);
    const data = await res.json();
    setPendingJobs(data);
  };

  const getDaysLeftNumber = (deadline) => {
    if (!deadline) return null;
    const today = new Date();
    const due = new Date(deadline);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  };

  const getDaysLeftText = (deadline) => {
    const days = getDaysLeftNumber(deadline);
    if (days === null) return "-";
    if (days < 0) return "Expired";
    if (days === 0) return "Today";
    if (days === 1) return "1 Day";
    return `${days} Days`;
  };

  const daysClass = (deadline) => {
    const days = getDaysLeftNumber(deadline);
    if (days === null) return "normal";
    if (days < 0) return "expired";
    if (days <= 3) return "urgent";
    return "normal";
  };

  const addOrUpdateApplied = async (e) => {
  e.preventDefault();

  if (!appliedForm.company || !appliedForm.position || !appliedForm.date) {
    alert("Please fill Company, Position, and Date Applied");
    return;
  }

  const payload = {
    company: appliedForm.company,
    position: appliedForm.position,
    location: appliedForm.location,
    type: appliedForm.type,
    date: appliedForm.date,
    status: appliedForm.status,
    followUp: appliedForm.followUp || null,
    contact: appliedForm.contact,
    salary: appliedForm.salary,
    link: appliedForm.link,
    notes: appliedForm.notes,
  };

  const url = appliedEditId
    ? `${API}/applied-jobs/${appliedEditId}`
    : `${API}/applied-jobs`;

  const method = appliedEditId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    alert("Failed to save job. Check backend terminal.");
    return;
  }

  setAppliedForm(emptyAppliedForm);
  setAppliedEditId(null);
  await loadAppliedJobs();
};

  const addOrUpdatePending = async (e) => {
    e.preventDefault();

    if (!pendingForm.company || !pendingForm.position || !pendingForm.deadline) {
      alert("Please fill Company, Position, and Deadline");
      return;
    }

    if (pendingEditId) {
      await fetch(`${API}/pending-jobs/${pendingEditId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pendingForm),
      });
      setPendingEditId(null);
    } else {
      await fetch(`${API}/pending-jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pendingForm),
      });
    }

    setPendingForm(emptyPendingForm);
    loadPendingJobs();
  };

  const deleteAppliedJob = async (id) => {
    await fetch(`${API}/applied-jobs/${id}`, { method: "DELETE" });
    loadAppliedJobs();
  };

  const deletePendingJob = async (id) => {
    await fetch(`${API}/pending-jobs/${id}`, { method: "DELETE" });
    loadPendingJobs();
  };

  const movePendingToApplied = async (job) => {
    const appliedJob = {
      company: job.company,
      position: job.position,
      location: job.location,
      type: job.type,
      date: new Date().toISOString().split("T")[0],
      status: "Applied",
      followUp: "",
      contact: "",
      salary: job.salary,
      link: job.link,
      notes: job.notes,
    };

    await fetch(`${API}/applied-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appliedJob),
    });

    await fetch(`${API}/pending-jobs/${job.id}`, { method: "DELETE" });

    loadAppliedJobs();
    loadPendingJobs();
    setTab("applied");
  };

  const countBy = (data, key) => {
    const result = {};
    data.forEach((item) => {
      result[item[key]] = (result[item[key]] || 0) + 1;
    });
    return Object.entries(result).map(([name, value]) => ({ name, value }));
  };

  const statusData = useMemo(() => countBy(appliedJobs, "status"), [appliedJobs]);
  const typeData = useMemo(() => countBy([...appliedJobs, ...pendingJobs], "type"), [appliedJobs, pendingJobs]);
  const priorityData = useMemo(() => countBy(pendingJobs, "priority"), [pendingJobs]);

  const monthlyData = useMemo(() => {
    const result = {};
    appliedJobs.forEach((job) => {
      if (job.date) {
        const month = new Date(job.date).toLocaleString("default", { month: "short" });
        result[month] = (result[month] || 0) + 1;
      }
    });
    return Object.entries(result).map(([month, applications]) => ({ month, applications }));
  }, [appliedJobs]);

  const filteredAppliedJobs = appliedJobs.filter((job) =>
    `${job.company} ${job.position} ${job.location} ${job.type} ${job.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredPendingJobs = pendingJobs.filter((job) =>
    `${job.company} ${job.position} ${job.location} ${job.type} ${job.priority}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalApplied = appliedJobs.length;
  const totalPending = pendingJobs.length;
  const active = appliedJobs.filter((j) => !["Rejected", "Offer"].includes(j.status)).length;
  const offers = appliedJobs.filter((j) => j.status === "Offer").length;
  const urgentPending = pendingJobs.filter((j) => {
    const days = getDaysLeftNumber(j.deadline);
    return days !== null && days >= 0 && days <= 3;
  }).length;

  const exportExcel = () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(appliedJobs), "Applied Jobs");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(pendingJobs), "Pending Jobs");
    XLSX.writeFile(workbook, "job-tracker.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Job Application Tracker", 14, 12);

    autoTable(doc, {
      startY: 20,
      head: [["Company", "Position", "Type", "Status", "Date"]],
      body: appliedJobs.map((job) => [
        job.company,
        job.position,
        job.type,
        job.status,
        job.date,
      ]),
    });

    doc.save("job-tracker.pdf");
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Job Application Tracker</h1>
          <p>Dark dashboard connected with MySQL database</p>
        </div>
      </header>

      <section className="cards">
        <StatCard title="Applied Jobs" value={totalApplied} icon={<Briefcase />} />
        <StatCard title="Pending Jobs" value={totalPending} icon={<CalendarDays />} />
        <StatCard title="Active" value={active} icon={<Activity />} />
        <StatCard title="Offers" value={offers} icon={<Trophy />} />
        <StatCard title="Urgent Pending" value={urgentPending} icon={<AlertTriangle />} />
      </section>

      <div className="tabs">
        <button className={tab === "applied" ? "activeTab" : ""} onClick={() => setTab("applied")}>
          Applied Jobs
        </button>
        <button className={tab === "pending" ? "activeTab" : ""} onClick={() => setTab("pending")}>
          Pending Jobs
        </button>
      </div>

      {tab === "applied" ? (
        <AppliedForm
          form={appliedForm}
          setForm={setAppliedForm}
          onSubmit={addOrUpdateApplied}
          editId={appliedEditId}
          cancel={() => {
            setAppliedEditId(null);
            setAppliedForm(emptyAppliedForm);
          }}
        />
      ) : (
        <PendingForm
          form={pendingForm}
          setForm={setPendingForm}
          onSubmit={addOrUpdatePending}
          editId={pendingEditId}
          cancel={() => {
            setPendingEditId(null);
            setPendingForm(emptyPendingForm);
          }}
        />
      )}


      <section className="panel">
        <div className="tableTop">
          <h2>{tab === "applied" ? "Applied Jobs" : "Pending Jobs"}</h2>

          <div className="tableActions">
            <div className="searchBox">
              <Search size={17} />
              <input placeholder="Search jobs..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            <button className="exportBtn" onClick={exportExcel}>
              <Download size={16} /> Excel
            </button>

            <button className="exportBtn" onClick={exportPDF}>
              <Download size={16} /> PDF
            </button>
          </div>
        </div>

        {tab === "applied" ? (
          <AppliedCards
            jobs={filteredAppliedJobs}
            editJob={(job) => {
              setAppliedForm({
  company: job.company || "",
  position: job.position || "",
  location: job.location || "",
  type: job.type || "Remote",
  date: job.date ? job.date.split("T")[0] : "",
  status: job.status || "Applied",
  followUp: job.followUp ? job.followUp.split("T")[0] : "",
  contact: job.contact || "",
  salary: job.salary || "",
  link: job.link || "",
  notes: job.notes || "",
});
              setAppliedEditId(job.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            deleteJob={deleteAppliedJob}
          />
        ) : (
          <PendingCards
            jobs={filteredPendingJobs}
            editJob={(job) => {
              setPendingForm(job);
              setPendingEditId(job.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            deleteJob={deletePendingJob}
            movePendingToApplied={movePendingToApplied}
            getDaysLeftText={getDaysLeftText}
            daysClass={daysClass}
          />
        )}
      </section>
    </div>
  );
}

function AppliedForm({ form, setForm, onSubmit, editId, cancel }) {
  return (
    <section className="panel">
      <h2>{editId ? "Update Applied Job" : "Add Applied Job"}</h2>

      <form className="jobForm" onSubmit={onSubmit}>
        <FormInput label="Company Name *" name="company" value={form.company} form={form} setForm={setForm} />
        <FormInput label="Job Position *" name="position" value={form.position} form={form} setForm={setForm} />
        <FormInput label="Job Location" name="location" value={form.location} form={form} setForm={setForm} />

        <FormSelect label="Job Type" name="type" value={form.type} form={form} setForm={setForm} options={["Remote", "In-Person", "Hybrid", "Travel"]} />

        <FormInput label="Date Applied *" name="date" type="date" value={form.date} form={form} setForm={setForm} />

        <FormSelect label="Application Status" name="status" value={form.status} form={form} setForm={setForm} options={["Applied", "Assessment", "Interview", "Offer", "Rejected"]} />

        <FormInput label="Follow-Up Date" name="followUp" type="date" value={form.followUp || ""} form={form} setForm={setForm} />
        <FormInput label="Contact Person" name="contact" value={form.contact || ""} form={form} setForm={setForm} />
        <FormInput label="Salary Range" name="salary" value={form.salary || ""} form={form} setForm={setForm} />
        <FormInput label="Job Link / URL" name="link" value={form.link || ""} form={form} setForm={setForm} />

        <div className="formGroup notesGroup">
          <label>Application Notes</label>
          <textarea value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>

        <button className="primaryBtn" type="submit">
          {editId ? <Save size={18} /> : <PlusCircle size={18} />}
          {editId ? "Update Job" : "Add Job"}
        </button>

        {editId && (
          <button className="cancelBtn" type="button" onClick={cancel}>
            <X size={18} /> Cancel
          </button>
        )}
      </form>
    </section>
  );
}

function PendingForm({ form, setForm, onSubmit, editId, cancel }) {
  return (
    <section className="panel">
      <h2>{editId ? "Update Pending Job" : "Add Pending Job"}</h2>

      <form className="jobForm" onSubmit={onSubmit}>
        <FormInput label="Company Name *" name="company" value={form.company} form={form} setForm={setForm} />
        <FormInput label="Job Position *" name="position" value={form.position} form={form} setForm={setForm} />
        <FormInput label="Job Location" name="location" value={form.location} form={form} setForm={setForm} />

        <FormSelect label="Job Type" name="type" value={form.type} form={form} setForm={setForm} options={["Remote", "In-Person", "Hybrid", "Travel"]} />

        <FormInput label="Application Deadline *" name="deadline" type="date" value={form.deadline} form={form} setForm={setForm} />
        <FormInput label="Salary Range" name="salary" value={form.salary || ""} form={form} setForm={setForm} />
        <FormInput label="Link / URL" name="link" value={form.link || ""} form={form} setForm={setForm} />

        <FormSelect label="Priority" name="priority" value={form.priority} form={form} setForm={setForm} options={["High", "Medium", "Low"]} />

        <div className="formGroup notesGroup">
          <label>Pending Job Notes</label>
          <textarea value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>

        <button className="primaryBtn" type="submit">
          {editId ? <Save size={18} /> : <PlusCircle size={18} />}
          {editId ? "Update Pending Job" : "Add Pending Job"}
        </button>

        {editId && (
          <button className="cancelBtn" type="button" onClick={cancel}>
            <X size={18} /> Cancel
          </button>
        )}
      </form>
    </section>
  );
}

function FormInput({ label, name, value, setForm, form, type = "text" }) {
  return (
    <div className="formGroup">
      <label>{label}</label>
      <input
        type={type}
        name={name}
        value={value || ""}
        placeholder={label}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </div>
  );
}

function FormSelect({ label, name, value, setForm, form, options }) {
  return (
    <div className="formGroup">
      <label>{label}</label>
      <select value={value || ""} onChange={(e) => setForm({ ...form, [name]: e.target.value })}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="statCard">
      <div className="statIcon">{icon}</div>
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  );
}


function AppliedCards({ jobs, editJob, deleteJob }) {
  if (jobs.length === 0) return <p className="emptyText">No applied jobs found.</p>;

  return (
    <div className="cardGrid">
      {jobs.map((job) => (
        <div className="jobCard" key={job.id}>
          <div className="jobCardTop">
            <div>
              <h3>{job.company}</h3>
              <p>{job.position}</p>
            </div>
            <span className={`badge ${String(job.status).toLowerCase()}`}>{job.status}</span>
          </div>

          <div className="jobInfo">
            <p><b>Location:</b> {job.location || "-"}</p>
            <p><b>Type:</b> {job.type}</p>
            <p><b>Date Applied:</b> {job.date}</p>
            <p><b>Follow-Up:</b> {job.followUp || "-"}</p>
            <p><b>Contact:</b> {job.contact || "-"}</p>
            <p><b>Salary:</b> {job.salary || "-"}</p>
            <p><b>Notes:</b> {job.notes || "-"}</p>
          </div>

          <div className="jobActions">
            {job.link && (
              <a href={job.link.startsWith("http") ? job.link : `https://${job.link}`} target="_blank">
                Open Link
              </a>
            )}
            <button onClick={() => editJob(job)}><Edit size={16} /> Edit</button>
            <button className="dangerBtn" onClick={() => deleteJob(job.id)}><Trash2 size={16} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PendingCards({ jobs, editJob, deleteJob, movePendingToApplied, getDaysLeftText, daysClass }) {
  if (jobs.length === 0) return <p className="emptyText">No pending jobs found.</p>;

  return (
    <div className="cardGrid">
      {jobs.map((job) => (
        <div className="jobCard" key={job.id}>
          <div className="jobCardTop">
            <div>
              <h3>{job.company}</h3>
              <p>{job.position}</p>
            </div>
            <span className={`daysBadge ${daysClass(job.deadline)}`}>
              {getDaysLeftText(job.deadline)}
            </span>
          </div>

          <div className="jobInfo">
            <p><b>Location:</b> {job.location || "-"}</p>
            <p><b>Job Type:</b> {job.type}</p>
            <p><b>Deadline:</b> {job.deadline}</p>
            <p><b>Priority:</b> {job.priority}</p>
            <p><b>Salary:</b> {job.salary || "-"}</p>
            <p><b>Notes:</b> {job.notes || "-"}</p>
          </div>

          <div className="jobActions">
            {job.link && (
              <a href={job.link.startsWith("http") ? job.link : `https://${job.link}`} target="_blank">
                Open Link
              </a>
            )}
            <button className="successBtn" onClick={() => movePendingToApplied(job)}>
              <CheckCircle size={16} /> Mark Applied
            </button>
            <button onClick={() => editJob(job)}><Edit size={16} /> Edit</button>
            <button className="dangerBtn" onClick={() => deleteJob(job.id)}><Trash2 size={16} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}