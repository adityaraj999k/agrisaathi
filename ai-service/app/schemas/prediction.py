from typing import List, Optional
from pydantic import BaseModel


class DiseasePredictionItem(BaseModel):
    label: str
    confidence: float
    is_low_confidence: bool


class PredictionResponse(BaseModel):
    model_version: str
    crop_hint: Optional[str] = None
    top_prediction: DiseasePredictionItem
    predictions: List[DiseasePredictionItem]
    limitations_note: str
