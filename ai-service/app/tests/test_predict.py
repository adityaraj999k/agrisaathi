import io
from fastapi.testclient import TestClient
from PIL import Image
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_predict_green_leaf():
    img = Image.new("RGB", (64, 64), color=(35, 160, 45))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    res = client.post(
        "/api/predict",
        files={"file": ("leaf.jpg", buf, "image/jpeg")},
        data={"crop_hint": "Wheat"},
    )
    assert res.status_code == 200
    body = res.json()
    assert "top_prediction" in body
    assert len(body["predictions"]) == 3
