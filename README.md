# CampusHire

**CampusHire is a campus placement portal built with MongoDB, Express, React, and Node.js.** Students can see which placement drives they qualify for, apply before the deadline, and track each hiring decision. Placement officers can publish drives, review applicants, and record interview outcomes.

I built CampusHire as my final-year BCS project to bring the student and placement officer workflows into one application.

## How it works

1. A placement officer publishes a drive with a company name, job role, deadline, and academic requirements.
2. A student signs up, completes their academic profile, and opens the drive.
3. CampusHire compares the student’s course, graduation year, CGPA, and active backlogs against the requirements. The student can see the result of each check.
4. An eligible student submits an application. The server rechecks eligibility and the deadline, and a unique database index prevents duplicate applications.
5. The officer reviews the applicant and updates their stage. The student can see the decision in **My Applications**.

**Application stages:** Applied → Shortlisted → Interview → Selected or Rejected

## Features

| Students | Placement officers |
|---|---|
| Create an account and sign in | Sign in to a dedicated officer dashboard |
| Save and update academic details | Publish drives with academic criteria and deadlines |
| Search drives by company or job role | View the drives they published |
| Compare eligibility requirements with their own profile | Open the applicant list for a specific drive |
| Apply once to each eligible, open drive | Shortlist applicants and move them to interview |
| Track application stages and view the latest update | Record a final selection or rejection |

## Screenshots

### 1. Student profile

<!-- Add docs/screenshots/student-profile.png here.
Capture the Profile page with the initials avatar, course, graduation year,
CGPA, backlogs, and completion bar visible. Use a demo account or mask the email. -->

![Student academic profile and completion status](docs/screenshots/student-profile.png)

### 2. Placement drives

<!-- Add docs/screenshots/placement-drives.png here.
Capture the Drives page with the search field and multiple drive cards visible.
Your screen showing NovaByte and LTM works well here. -->

![Searchable placement drives with academic requirements and deadlines](docs/screenshots/placement-drives.png)

### 3. Eligibility comparison

<!-- Add docs/screenshots/drive-eligibility.png here.
Open LTM → Analyst Trainee. Capture the company, role, and complete eligibility
table showing Required, Your profile, and Result. Include the application status
or Apply button at the bottom. -->

![LTM drive comparing four eligibility requirements with the student's profile](docs/screenshots/drive-eligibility.png)

### 4. Officer dashboard

<!-- Add docs/screenshots/officer-dashboard.png here.
Capture My published drives with the Create drive button, deadlines, and
View applicants links. Your screen with the LTM publication message fits here. -->

![Officer dashboard showing published drives and applicant management links](docs/screenshots/officer-dashboard.png)

### 5. Officer interview decision

<!-- Add docs/screenshots/officer-decision.png here.
Use the screenshot you took when the LTM applicant was at Interview and the
Mark selected and Mark rejected buttons were visible. Mask the applicant's email. -->

![Officer reviewing an applicant and recording an interview outcome](docs/screenshots/officer-decision.png)

### 6. Student application tracker

<!-- Add docs/screenshots/my-applications.png here.
Sign in as the student and open My Applications. Capture LTM marked Selected
and NovaByte marked Shortlisted together, if possible. -->

![Student tracking different hiring stages for the LTM and NovaByte applications](docs/screenshots/my-applications.png)

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, React Router, CSS, Vite |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Version control | Git, GitHub |

## Project structure

```text
campushire/
├── client/
│   ├── public/             # CampusHire logo and public assets
│   ├── src/
│   │   ├── pages/          # Student and officer pages
│   │   ├── App.jsx         # Application routes and navigation
│   │   └── StudentSession.jsx
│   └── vite.config.js      # Frontend development proxy
├── server/
│   ├── middleware/         # Authentication and officer access checks
│   ├── models/             # User, Drive, and Application schemas
│   ├── routes/             # Authentication, drives, and applications
│   └── index.js            # Express entry point and database connection
├── docs/screenshots/       # Images displayed in this README
└── README.md
```

## Run locally

### Prerequisites

- Node.js 22.12+ or a newer supported LTS version, with npm
- Git
- A MongoDB Atlas cluster, a database user, and access enabled for your current IP address

### 1. Clone the repository

```bash
git clone https://github.com/ankitapawar27/campushire.git
cd campushire
```

### 2. Configure the backend

Create a file named `server/.env` with the following settings. Replace the example values with your own.

```dotenv
PORT=5000
MONGODB_URI=mongodb+srv://<database-user>:<encoded-password>@<cluster-host>/
JWT_SECRET=<your-random-signing-secret>
```

Generate a signing secret with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. Keep `server/.env` private. The backend uses the `campushire` database.

### 3. Start the backend — Terminal 1

From the repository root:

```bash
cd server
npm ci
npm run dev
```

Open `http://localhost:5000/api/health`. A successful connection returns:

```json
{"project":"CampusHire","status":"ok","database":"connected"}
```

### 4. Start the frontend — Terminal 2

Open a second terminal at the repository root:

```bash
cd client
npm ci
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`. During development, Vite forwards `/api` requests to the backend on port `5000`.

### 5. Try both roles

- **Student:** Click **Create a student account**, register, sign in, and complete the academic profile.
- **Placement officer:** For your own local demo, register a separate account. In your Atlas `campushire.users` collection, locate that account by email and change its `role` from `student` to `officer`. Sign in with that account to open the officer dashboard.

Use separate accounts to demonstrate the workflow. The officer publishes a drive, the student applies, and the officer updates the application stage.

## Implementation highlights

- **Account-specific access:** Students can view their own applications. Officers can manage applicants for drives they created. Express enforces these permissions on the server.
- **Explainable eligibility:** Each drive shows the required value, the student’s value, and the result for all four academic checks.
- **Duplicate prevention:** MongoDB enforces a unique combination of student ID and drive ID for every application.
- **Controlled stage changes:** Each update checks the application’s current stage before saving the next one.
- **Separate page URLs:** Profiles, drive details, application lists, and officer applicant views can be opened directly and refreshed.

## Author

**Ankita Pawar** · Final-year BCS project  
[GitHub profile](https://github.com/ankitapawar27)