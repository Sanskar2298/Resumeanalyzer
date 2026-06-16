import spacy
import re
from typing import List, Dict, Set

# Predefined skills database mapping lowercase to properly formatted titles
SKILL_CHECKLIST = [
    # Programming Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "ruby", "go", "rust", "php", 
    "html", "css", "sql", "kotlin", "swift", "scala", "r", "perl", "bash",
    # Frameworks & Libraries
    "react", "angular", "vue", "next.js", "express", "django", "flask", "fastapi", "spring boot",
    "laravel", "asp.net", "pytorch", "tensorflow", "keras", "scikit-learn", "pandas", "numpy", 
    "jquery", "bootstrap", "tailwind", "node.js", "nest.js", "redux", "graphql", "apollo",
    # Databases & Caching
    "mongodb", "postgresql", "mysql", "redis", "sqlite", "oracle", "cassandra", "elasticsearch",
    "dynamodb", "mariadb", "firebase", "neo4j",
    # DevOps & Cloud
    "docker", "kubernetes", "aws", "gcp", "azure", "terraform", "jenkins", "git", "github", 
    "gitlab", "nginx", "apache", "ansible", "prometheus", "grafana", "linux", "cloudformation",
    # Concepts & Methodologies
    "agile", "scrum", "jira", "rest api", "websockets", "oauth", "jwt", "unit testing", 
    "system design", "microservices", "serverless", "machine learning", "nlp", "deep learning", 
    "computer vision", "data science", "devops", "ci/cd", "oop", "mvc"
]

class SkillExtractor:
    def __init__(self):
        # Attempt to load small English spaCy pipeline
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except Exception as e:
            print(f"Warning: spaCy model 'en_core_web_sm' not found. Using fallback dictionary matching. Error: {e}")
            self.nlp = None

    def clean_text(self, text: str) -> str:
        text = text.lower()
        # Clean double spaces, newlines, tabs
        text = re.sub(r'\s+', ' ', text)
        return text

    def extract_skills(self, text: str) -> List[str]:
        cleaned = self.clean_text(text)
        found_skills = set()
        
        # 1. Regex boundary matching
        for skill in SKILL_CHECKLIST:
            escaped_skill = re.escape(skill)
            
            # Handle special characters at boundary ends like C++, C#
            if skill.endswith('++') or skill.endswith('#'):
                pattern = rf"\b{escaped_skill}(?:\s|\b|$)"
            elif '.' in skill:
                pattern = rf"\b{escaped_skill}\b"
            else:
                pattern = rf"\b{escaped_skill}\b"
                
            if re.search(pattern, cleaned):
                found_skills.add(self._format_skill_name(skill))

        # 2. Extract skills using spaCy noun chunks if loaded
        if self.nlp:
            try:
                doc = self.nlp(text)
                for chunk in doc.noun_chunks:
                    chunk_text = chunk.text.lower().strip()
                    if chunk_text in SKILL_CHECKLIST:
                        found_skills.add(self._format_skill_name(chunk_text))
            except Exception as e:
                print(f"spaCy NLP matching encountered an issue: {e}")

        return sorted(list(found_skills))

    def _format_skill_name(self, skill: str) -> str:
        mapping = {
            "python": "Python", "javascript": "JavaScript", "typescript": "TypeScript",
            "java": "Java", "c++": "C++", "c#": "C#", "ruby": "Ruby", "go": "Go", "rust": "Rust",
            "php": "PHP", "html": "HTML", "css": "CSS", "sql": "SQL", "kotlin": "Kotlin",
            "swift": "Swift", "scala": "Scala", "r": "R", "perl": "Perl", "bash": "Bash",
            "react": "React", "angular": "Angular", "vue": "Vue", "next.js": "Next.js",
            "express": "Express", "django": "Django", "flask": "Flask", "fastapi": "FastAPI",
            "spring boot": "Spring Boot", "laravel": "Laravel", "asp.net": "ASP.NET",
            "pytorch": "PyTorch", "tensorflow": "TensorFlow", "keras": "Keras",
            "scikit-learn": "scikit-learn", "pandas": "Pandas", "numpy": "NumPy",
            "jquery": "jQuery", "bootstrap": "Bootstrap", "tailwind": "Tailwind",
            "node.js": "Node.js", "nest.js": "Nest.js", "redux": "Redux", "graphql": "GraphQL",
            "apollo": "Apollo", "mongodb": "MongoDB", "postgresql": "PostgreSQL",
            "mysql": "MySQL", "redis": "Redis", "sqlite": "SQLite", "oracle": "Oracle",
            "cassandra": "Cassandra", "elasticsearch": "Elasticsearch", "dynamodb": "DynamoDB",
            "mariadb": "MariaDB", "firebase": "Firebase", "neo4j": "Neo4j", "docker": "Docker",
            "kubernetes": "Kubernetes", "aws": "AWS", "gcp": "GCP", "azure": "Azure",
            "terraform": "Terraform", "jenkins": "Jenkins", "git": "Git", "github": "GitHub",
            "gitlab": "GitLab", "nginx": "Nginx", "apache": "Apache", "ansible": "Ansible",
            "prometheus": "Prometheus", "grafana": "Grafana", "linux": "Linux",
            "cloudformation": "CloudFormation", "agile": "Agile", "scrum": "Scrum",
            "jira": "Jira", "rest api": "REST API", "websockets": "WebSockets", "oauth": "OAuth",
            "jwt": "JWT", "unit testing": "Unit Testing", "system design": "System Design",
            "microservices": "Microservices", "serverless": "Serverless",
            "machine learning": "Machine Learning", "nlp": "NLP", "deep learning": "Deep Learning",
            "computer vision": "Computer Vision", "data science": "Data Science",
            "devops": "DevOps", "ci/cd": "CI/CD", "oop": "OOP", "mvc": "MVC"
        }
        return mapping.get(skill.lower(), skill.title())

skill_extractor = SkillExtractor()
