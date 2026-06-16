import os
from sentence_transformers import SentenceTransformer, util
from app.services.extractor import skill_extractor

class ResumeMatcher:
    def __init__(self):
        model_name = os.getenv("MODEL_NAME", "all-MiniLM-L6-v2")
        print(f"Loading SentenceTransformer model '{model_name}' on CPU...")
        # Load the model directly onto CPU for local development environment compatibility
        self.model = SentenceTransformer(model_name, device="cpu")
        print("SentenceTransformer model loaded successfully.")

    def match(self, resume_text: str, jd_text: str) -> dict:
        # Calculate semantic embedding vectors
        resume_emb = self.model.encode(resume_text, convert_to_tensor=True)
        jd_emb = self.model.encode(jd_text, convert_to_tensor=True)
        
        # Compute cosine similarity
        similarity = util.cos_sim(resume_emb, jd_emb).item()
        
        # Convert cosine similarity to percentage score
        match_score = round(max(0.0, similarity) * 100, 2)

        # Extract skills
        resume_skills = set(skill_extractor.extract_skills(resume_text))
        jd_skills = set(skill_extractor.extract_skills(jd_text))

        # Perform set operations to analyze gaps
        matched_skills = sorted(list(resume_skills.intersection(jd_skills)))
        missing_skills = sorted(list(jd_skills.difference(resume_skills)))
        
        # High impact keywords to add
        ats_keywords = missing_skills[:6]
        
        # Actionable improvements suggestions
        suggestions = []
        if len(missing_skills) == 0:
            suggestions.append("Excellent alignment! Your profile matches all identified skill areas.")
        else:
            top_missing = missing_skills[:4]
            suggestions.append(f"Incorporate missing core skills: {', '.join(top_missing)}.")
            suggestions.append(f"Describe hands-on projects showing application of {top_missing[0]} to validate capability.")
            
        if match_score < 40:
            suggestions.append("The similarity score is low. Try rewording your summary and achievements to match the job post language.")
        elif match_score < 70:
            suggestions.append("Moderate match. Adding targeted keywords will help pass standard ATS thresholds.")
        else:
            suggestions.append("Strong match! Prepare talking points demonstrating your listed skills for the interview.")

        return {
            "matchScore": match_score,
            "matchedSkills": matched_skills,
            "missingSkills": missing_skills,
            "atsKeywords": ats_keywords,
            "suggestions": suggestions,
            "resumeSkills": sorted(list(resume_skills)),
            "jdSkills": sorted(list(jd_skills))
        }

# Singleton instance
resume_matcher = ResumeMatcher()
