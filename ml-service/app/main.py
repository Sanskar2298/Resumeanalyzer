from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import health, match

app = FastAPI(
    title="ResumeRadar ML Service",
    description="NLP and Semantic Search service for comparing resumes and job descriptions",
    version="1.0.0"
)

# Allow requests from all origins (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(match.router, prefix="/api", tags=["Match"])
