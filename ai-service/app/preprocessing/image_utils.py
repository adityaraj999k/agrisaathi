import io
import numpy as np
from PIL import Image


def preprocess_leaf_image(image_bytes: bytes, target_size: tuple[int, int] = (224, 224)) -> np.ndarray:
    """Validate, convert to RGB, resize, and normalize pixel intensities to [0, 1]."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(target_size)
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return arr
