# 🚀 Job Application Tracker

<p align="center">

<img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react">
<img src="https://img.shields.io/badge/Node.js-Backend-green?style=for-the-badge&logo=node.js">
<img src="https://img.shields.io/badge/Express.js-API-black?style=for-the-badge&logo=express">
<img src="https://img.shields.io/badge/MySQL-Database-orange?style=for-the-badge&logo=mysql">
<img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge">

</p>

A **Full Stack Job Application Tracker** built using **React.js, Node.js, Express.js, and MySQL**. The application helps users organize job applications, track pending opportunities, monitor interview progress, update application status, and manage follow-ups through an intuitive, responsive dashboard.

---

# ✨ Features

## 📌 Applied Jobs

* Add Job Applications
* Edit Job Details
* Delete Applications
* Search Applications
* Update Application Status
* Follow-Up Tracking
* Salary Tracking
* Recruiter Contact Details
* Job Link Storage
* Personal Notes

---

## ⏳ Pending Jobs

* Save Jobs to Apply Later
* Deadline Tracking
* Priority Levels

  * 🔴 High
  * 🟡 Medium
  * 🟢 Low
* Edit Pending Jobs
* Delete Pending Jobs
* Search Pending Jobs

---

## 📊 Dashboard

* Total Applied Jobs
* Total Pending Jobs
* Active Applications
* Offers Received
* Urgent Pending Jobs

---

## 💾 Database Operations

* MySQL Database Integration
* REST API
* CRUD Operations
* Real-time Updates
* Persistent Storage

---

## 🎨 User Interface

* Modern White Dashboard
* Premium Card Layout
* Responsive Design
* Clean Typography
* Beautiful Shadows
* Mobile Responsive
* Desktop Responsive
* Full HD Layout
* Professional UI Components

---

# 🛠 Tech Stack

### Frontend

* React.js
* Vite
* CSS3
* JavaScript (ES6+)
* Fetch API
* Lucide React Icons

### Backend

* Node.js
* Express.js

### Database

* MySQL

### Tools

* Visual Studio Code
* Git
* GitHub
* MySQL Workbench

---

# 📂 Project Structure

```
Job-Application-Tracker
│
├── backend
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── node_modules
│
├── frontend
│   ├── public
│   ├── src
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── assets
│   │
│   ├── package.json
│   └── vite.config.js
│
├── database
│   └── job_tracker.sql
│
├── screenshots
│   ├── dashboard.png
│   ├── applied-jobs.png
│   ├── pending-jobs.png
│   └── database.png
│
├── .gitignore
└── README.md
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/saivarshith123/Job-Application-Tracker.git
```

```bash
cd Job-Application-Tracker
```

---

# Install Frontend

```bash
cd frontend

npm install

npm run dev
```

Runs on

```
http://localhost:5173
```

---

# Install Backend

```bash
cd backend

npm install

npm run dev
```

Runs on

```
http://localhost:5000
```

---

# Configure MySQL

Create a new database

```sql
CREATE DATABASE job_tracker;
```

Import the SQL file.

Create a `.env` file inside the backend folder:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_tracker
PORT=5000
```

---

# REST API

## Applied Jobs

| Method | Endpoint              |
| ------ | --------------------- |
| GET    | /api/applied-jobs     |
| POST   | /api/applied-jobs     |
| PUT    | /api/applied-jobs/:id |
| DELETE | /api/applied-jobs/:id |

---

## Pending Jobs

| Method | Endpoint              |
| ------ | --------------------- |
| GET    | /api/pending-jobs     |
| POST   | /api/pending-jobs     |
| PUT    | /api/pending-jobs/:id |
| DELETE | /api/pending-jobs/:id |

---

# 🚀 Future Improvements

* User Authentication
* JWT Login
* Resume Upload
* Company Logos
* Email Reminders
* Calendar Integration
* Analytics Dashboard
* Interview Timeline
* Notifications
* AI Resume Analyzer
* AI Cover Letter Generator
* AI Job Recommendation System
* Excel Export
* PDF Export
* Cloud Deployment

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create your feature branch

```
git checkout -b feature-name
```

3. Commit your changes

```
git commit -m "Add new feature"
```

4. Push your branch

```
git push origin feature-name
```

5. Open a Pull Request

---

# 👨‍💻 Author

## Gotam Sai Varshith

**Artificial Intelligence Engineer | Machine Learning Developer | Full Stack Developer**

GitHub

https://github.com/saivarshith123

---

# ⭐ Support

If you found this project useful, please consider giving it a **⭐ Star** on GitHub. Your support helps the project gain visibility and encourages future improvements.

---

# 📜 License

This project is licensed under the **MIT License**.
