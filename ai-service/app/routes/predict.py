from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.model.classifier import predict_leaf_condition
from app.preprocessing.image_utils import preprocess_leaf_image
from app.schemas.prediction import PredictionResponse

router = APIRouter()
MAX_BYTES = 5 * 1024 * 1024


@router.post("/predict", response_model=PredictionResponse)
async def predict(
    file: UploadFile = File(...),
    crop_hint: str = Form(default=""),
):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="Unsupported image format. Use JPEG, PNG, or WEBP.")

    contents = await file.read()
    if len(contents) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 5 MB limit.")

    try:
        arr = preprocess_leaf_image(contents)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image payload: {exc}") from exc

    return predict_leaf_condition(arr, crop_hint=crop_hint)
