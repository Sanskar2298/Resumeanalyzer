import os
from dotenv import load_dotenv

# Load env variables from .env file
load_dotenv()

PORT = int(os.getenv("PORT", "8000"))
HOST = os.getenv("HOST", "0.0.0.0")
MODEL_NAME = os.getenv("MODEL_NAME", "all-MiniLM-L6-v2")
