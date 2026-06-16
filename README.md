# ResumeRadar — AI Resume Screener & Job Match Engine

ResumeRadar is a full-stack, AI-powered resume screening and career matching platform. The application parses PDF resumes, extracts their technical profiles, maps semantic compatibility with job descriptions using custom sentence embeddings, and visualizes skills gaps.

---

## 🚀 Core Features
1. **User Authentication & Authorization**: Secure JWT-based registration and login, with custom user access controls for Candidate (`jobseeker`) and Administrator (`recruiter`) roles.
2. **Local Resume Ingestion**: Secure multi-part upload of PDF resumes, indexed directly in MongoDB. Text contents are parsed synchronously using local text extraction streams.
3. **Advanced Semantic Matcher**: Integrates a Python FastAPI microservice utilizing a SentenceTransformer language model (`all-MiniLM-L6-v2`) to perform semantic cosine similarity comparisons.
4. **Skills Gaps & ATS Visualizer**: Computes exact matching and missing skill checklists, flags high-priority ATS keywords, and outputs actionable candidate summary advice.
5. **Interactive Analytics Dashboard**: Glassmorphic dark UI dashboards containing score card distributions, Candidate resume databases, and past report histories.

---

## 🛠️ Technology Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, Mongoose
- **Database**: MongoDB (Local or Atlas)
- **ML Microservice**: Python 3.9+, FastAPI, SentenceTransformers, spaCy, scikit-learn

---

## 📂 Project Architecture
```
resumeradar/
├── backend/                  # Node.js + Express + TypeScript API
│   ├── uploads/              # Local resume PDF files (Git-ignored)
│   ├── src/
│   │   ├── config/           # Database setup
│   │   ├── middleware/       # JWT Auth & Global Error Handling
│   │   ├── models/           # Mongoose schemas (User, Resume, MatchReport)
│   │   ├── routes/           # Routing controllers (auth, resumes, matches)
│   │   ├── services/         # FastAPI communication client
│   │   └── server.ts         # Express entry point
│   ├── package.json
│   └── .env
├── ml-service/               # Python FastAPI NLP microservice
│   ├── app/
│   │   ├── api/routes/       # Health checks & comparison endpoints
│   │   ├── core/             # Environment configurations
│   │   ├── services/         # SentenceTransformer matcher & spaCy extractors
│   │   └── main.py           # FastAPI entry point
│   ├── requirements.txt
│   ├── run.py                # Service runner script
│   └── .env
├── frontend/                 # Next.js SPA
│   ├── app/                  # Route pages, global layouts, and styles
│   ├── components/           # Navbar, SkillPills, and ScoreCards
│   ├── lib/                  # Axios HTTP configurations
│   ├── types/                # TypeScript interfaces
│   └── package.json
├── docker-compose.yml        # Orchestration script (MongoDB container)
├── api_testing_guide.md      # Testing documentation and curl recipe list
└── README.md                 # Setup and run guide
```

---

## 📦 Setup & Installation Instructions

Follow these steps in order to set up the application on your computer.

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.9 or higher)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Optional, to run MongoDB)

---

### Step 1: Start MongoDB
You can run MongoDB locally on your system, connect to an Atlas cluster, or use the provided Docker Compose file to start a local database container.

If you have Docker installed, open your terminal in the root workspace folder and run:
```bash
docker-compose up -d
```
This starts a MongoDB instance running on `localhost:27017` with data persistence.

---

### Step 2: Configure & Start Backend API
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Copy the `.env.example` file to `.env`:
   ```bash
   copy .env.example .env
   ```
   *(Ensure `MONGODB_URI` points to your active database. The default `mongodb://localhost:27017/resumeradar` is pre-configured for Docker).*
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The Express server will start running on **`http://localhost:5000`**.*

---

### Step 3: Configure & Start Python ML Service
1. Navigate to the `ml-service` folder:
   ```bash
   cd ../ml-service
   ```
2. Create and activate a Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install the required libraries:
   ```bash
   pip install -r requirements.txt
   ```
4. Download the small spaCy English pipeline:
   ```bash
   python -m spacy download en_core_web_sm
   ```
5. Run the microservice startup script:
   ```bash
   python run.py
   ```
   *The FastAPI server will start running on **`http://localhost:8000`**.*

---

### Step 4: Configure & Start Next.js Frontend
1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on **`http://localhost:3000`**.*

Open your web browser and navigate to **`http://localhost:3000`** to access the ResumeRadar portal.

---

## 🧪 Testing the APIs
You can test each API endpoint (registration, upload, and comparison matching) using the step-by-step instructions and curl commands provided in [api_testing_guide.md](file:///c:/Users/sansk/OneDrive/Desktop/Resume%20Radar/api_testing_guide.md).