from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.matcher import resume_matcher
from app.services.extractor import skill_extractor

router = APIRouter()

class MatchRequest(BaseModel):
    resumeText: str
    jdText: str

class ExtractRequest(BaseModel):
    text: str

@router.post("/match")
def match_resume(payload: MatchRequest):
    try:
        if not payload.resumeText.strip():
            raise HTTPException(status_code=400, detail="resumeText cannot be empty")
        if not payload.jdText.strip():
            raise HTTPException(status_code=400, detail="jdText cannot be empty")
            
        result = resume_matcher.match(payload.resumeText, payload.jdText)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/extract-skills")
def extract_skills_endpoint(payload: ExtractRequest):
    try:
        skills = skill_extractor.extract_skills(payload.text)
        return {"skills": skills}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
