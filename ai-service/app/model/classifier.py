import numpy as np

MODEL_VERSION = "leaf-color-baseline-v1.0"
LOW_CONFIDENCE_THRESHOLD = 0.65

CLASSES = [
    "Healthy Leaf",
    "Leaf Blight / Fungal Spot",
    "Yellow Rust / Leaf Rust",
    "Powdery Mildew",
    "Nutrient Chlorosis / Moisture Stress",
]


def predict_leaf_condition(img_array: np.ndarray, crop_hint: str = "") -> dict:
    """
    Lightweight baseline leaf color/texture heuristic classifier.
    Intended as a replaceable inference wrapper for a trained TensorFlow/PyTorch PlantVillage model.
    """
    r_mean = float(np.mean(img_array[:, :, 0]))
    g_mean = float(np.mean(img_array[:, :, 1]))
    b_mean = float(np.mean(img_array[:, :, 2]))
    brightness = float(np.mean(img_array))

    green_dominance = g_mean - max(r_mean, b_mean)
    yellow_score = (r_mean + g_mean) / 2.0 - b_mean

    scores = {
        "Healthy Leaf": max(0.05, 0.45 + green_dominance * 2.5),
        "Leaf Blight / Fungal Spot": max(0.05, 0.30 + (r_mean - g_mean) * 2.0),
        "Yellow Rust / Leaf Rust": max(0.05, 0.22 + yellow_score * 0.9),
        "Powdery Mildew": max(0.05, 0.18 + max(0.0, brightness - 0.65) * 1.8),
        "Nutrient Chlorosis / Moisture Stress": max(0.05, 0.25 + max(0.0, yellow_score - 0.15) * 1.1),
    }

    total = sum(scores.values())
    ranked = sorted(
        [
            {
                "label": label,
                "confidence": round(val / total, 3),
                "is_low_confidence": (val / total) < LOW_CONFIDENCE_THRESHOLD,
            }
            for label, val in scores.items()
        ],
        key=lambda x: x["confidence"],
        reverse=True,
    )

    top = ranked[0]
    if top["confidence"] < LOW_CONFIDENCE_THRESHOLD:
        top = {
            "label": "Uncertain / Low Confidence",
            "confidence": top["confidence"],
            "is_low_confidence": True,
        }

    return {
        "model_version": MODEL_VERSION,
        "crop_hint": crop_hint or None,
        "top_prediction": top,
        "predictions": ranked[:3],
        "limitations_note": (
            "Baseline visual screening only. Lighting, shadows, and multiple simultaneous stresses "
            "can reduce accuracy; confirm with a local KVK agronomist."
        ),
    }
