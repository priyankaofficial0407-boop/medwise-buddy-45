from fastapi import FastAPI

app = FastAPI(
    title="MedWise AI API",
    description="AI-Powered Medicine Price Intelligence Platform",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "MedWise AI Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }