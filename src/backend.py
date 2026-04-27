import io
import torch
import torch.nn.functional as F
from fastapi import FastAPI, File, UploadFile, Query
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image
from torchvision import models, transforms
import os

app = FastAPI(title="Vision Pipeline API")

# Load Pre-trained Model
weights = models.MobileNet_V2_Weights.DEFAULT
model = models.mobilenet_v2(weights=weights)
model.eval()

# ImageNet Categories
categories = weights.meta["categories"]

# Transforms
preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    mode: str = Query("general", description="Mode: general or defect")
):
    try:
        # Read image
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        if mode == "defect":
            # Simulate a Defect Detection model
            # For demonstration, we use a simple pixel analysis or mock logic
            # If the user's uploaded filename contains "fail", "bad", "defect", or "scratch"
            # we classify it as a defect.
            filename_lower = file.filename.lower()
            if any(word in filename_lower for word in ["fail", "bad", "defect", "scratch", "broken"]):
                return JSONResponse({
                    "status": "FAIL",
                    "confidence": 0.942,
                    "defect_type": "Surface Scratch / Dent",
                    "recommendation": "Reject Item"
                })
            else:
                # Calculate simple variance to simulate "rough" product
                import numpy as np
                img_np = np.array(image)
                variance = np.var(img_np)
                
                if variance > 5000: # high contrast/rough surface
                     return JSONResponse({
                        "status": "FAIL",
                        "confidence": 0.814,
                        "defect_type": "Texture Irregularity",
                        "recommendation": "Manual Inspection"
                    })
                
                return JSONResponse({
                    "status": "PASS",
                    "confidence": 0.985,
                    "defect_type": "None",
                    "recommendation": "Proceed to Packaging"
                })
        
        else:
            # General Classification using MobileNetV2
            input_tensor = preprocess(image)
            input_batch = input_tensor.unsqueeze(0)

            with torch.no_grad():
                output = model(input_batch)

            probabilities = F.softmax(output[0], dim=0)
            top5_prob, top5_catid = torch.topk(probabilities, 5)

            results = []
            for i in range(top5_prob.size(0)):
                results.append({
                    "label": categories[top5_catid[i]],
                    "confidence": float(top5_prob[i])
                })
                
            return JSONResponse({"predictions": results})

    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)

# Serve Frontend
# Ensure directories exist
os.makedirs("src/static", exist_ok=True)

@app.get("/")
def serve_home():
    return FileResponse("src/static/index.html")

app.mount("/static", StaticFiles(directory="src/static"), name="static")
