# ResumeRadar — API Testing Guide

This guide describes how to manually test the Backend API and Python ML Service endpoints using `curl` or Postman.

## Service Ports
- **Backend Node.js API**: `http://localhost:5000`
- **FastAPI ML Microservice**: `http://localhost:8000`

---

## 1. Authentication Endpoints (Backend)

### A. Register User
Create a new user account. Specify the role as either `"jobseeker"` or `"recruiter"`.

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Candidate",
    "email": "jane@resumeradar.io",
    "password": "securepassword123",
    "role": "jobseeker"
  }'
```

**Response (201 Created):**
```json
{
  "token": "JWT_TOKEN_HERE",
  "user": {
    "id": "USER_ID_HEX",
    "name": "Jane Candidate",
    "email": "jane@resumeradar.io",
    "role": "jobseeker"
  }
}
```

### B. Login User
Authenticate using email and password to retrieve a JWT token.

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@resumeradar.io",
    "password": "securepassword123"
  }'
```

### C. Get Profile
Fetch details of the currently authenticated user session. Replace `JWT_TOKEN_HERE` with the token received from Register/Login.

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

---

## 2. Resume Upload & Parsing Endpoints (Backend)

### A. Upload Resume (Multipart Form)
Upload a PDF resume. This endpoint extracts raw text content and triggers an automatic skills analysis request.

```bash
curl -X POST http://localhost:5000/api/resumes/upload \
  -H "Authorization: Bearer JWT_TOKEN_HERE" \
  -F "resume=@/path/to/your/resume.pdf"
```

### B. List Resumes
Fetch all resumes uploaded by the current user (Jobseekers see only their own uploads, Recruiters see all uploads).

```bash
curl -X GET http://localhost:5000/api/resumes \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

### C. Delete Resume
Delete a resume document and wipe its physical PDF copy from local storage.

```bash
curl -X DELETE http://localhost:5000/api/resumes/RESUME_ID_HEX \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

---

## 3. Comparison & Match Engine Endpoints (Backend)

### A. Run Job Description Comparison
Select an uploaded resume and match it against pasted job description details.

```bash
curl -X POST http://localhost:5000/api/matches/compare \
  -H "Authorization: Bearer JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "resumeId": "RESUME_ID_HEX",
    "jobDescription": "We are looking for a Python Software Engineer with strong skills in FastAPI, PostgreSQL, Docker, and AWS."
  }'
```

**Response (210 Created):**
```json
{
  "message": "Match report generated successfully",
  "report": {
    "_id": "REPORT_ID_HEX",
    "userId": "USER_ID_HEX",
    "resumeId": {
      "_id": "RESUME_ID_HEX",
      "fileName": "resume.pdf"
    },
    "jobDescription": "We are looking for a...",
    "matchScore": 76.5,
    "matchedSkills": ["Python", "FastAPI"],
    "missingSkills": ["PostgreSQL", "Docker", "AWS"],
    "atsKeywords": ["PostgreSQL", "Docker", "AWS"],
    "suggestions": [
      "Incorporate missing core skills: PostgreSQL, Docker, AWS.",
      "Describe projects utilizing PostgreSQL to validate capability."
    ]
  }
}
```

### B. Fetch Match History
Retrieve past comparison runs.

```bash
curl -X GET http://localhost:5000/api/matches/history \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

### C. Fetch Dashboard Statistics
Get average match rates and score distributions.

```bash
curl -X GET http://localhost:5000/api/matches/stats \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

---

## 4. ML Service Independent Endpoints (FastAPI)

These endpoints run on the Python service directly and do not require user authentication. They are called internally by the Express backend.

### A. Health Status
Check if the ML model loading completed.

```bash
curl -X GET http://localhost:8000/health
```

### B. Extract Skills from Text
Extract tech skills dictionary matches.

```bash
curl -X POST http://localhost:8000/api/extract-skills \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Senior Backend Architect proficient in Node.js, TypeScript, React, and MongoDB."
  }'
```

### C. Match Resume text to JD text
Compute SentenceTransformers similarity.

```bash
curl -X POST http://localhost:8000/api/match \
  -H "Content-Type: application/json" \
  -d '{
    "resumeText": "Experienced developer with Python, Django, PostgreSQL, and Git.",
    "jdText": "Seeking a backend engineer with Python, Git, Docker, and GCP."
  }'
```
