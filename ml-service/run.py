import uvicorn
from app.core import config

if __name__ == "__main__":
    print(f"Starting ResumeRadar ML Service on {config.HOST}:{config.PORT}...")
    uvicorn.run(
        "app.main:app",
        host=config.HOST,
        port=config.PORT,
        reload=True
    )
