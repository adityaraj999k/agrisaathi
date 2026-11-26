from fastapi import FastAPI
from app.routes.predict import router as predict_router

app = FastAPI(
    title="AgriSaathi Crop Disease Screening Service",
    description="Isolated image preprocessing and leaf-health screening microservice.",
    version="1.0.0",
)

app.include_router(predict_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "agrisaathi-ai", "model_version": "leaf-baseline-v1.0"}
