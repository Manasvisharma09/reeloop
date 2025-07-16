from flask import Flask, request, jsonify
import torch
from torchvision.models import resnet50
from torchvision import transforms
from PIL import Image
import json
import os
import requests
from io import BytesIO

app = Flask(__name__)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

IMG_SIZE = 224
transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225])
])

action_map = {
    'unusable': 'Dispose',
    'new': 'Resell',
    'slightly_damaged': 'Refurbish'
}

def load_model(product):
    model_path = f"./Model/{product}_model.pth"
    map_path = f"./Model/{product}_map.json"

    if not os.path.exists(model_path) or not os.path.exists(map_path):
        raise Exception("Model or class map not found!")

    model = resnet50(weights=None)
    with open(map_path) as f:
        class_to_idx = json.load(f)

    idx_to_class = {v: k for k, v in class_to_idx.items()}
    model.fc = torch.nn.Linear(model.fc.in_features, len(class_to_idx))
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.to(device).eval()

    return model, idx_to_class

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    image_url = data.get('imageUrl')
    product = data.get('product')

    if not image_url or not product:
        return jsonify({"error": "Missing imageUrl or product"}), 400

    try:
        # Download image from imageUrl
        response = requests.get(image_url)
        if response.status_code != 200:
            return jsonify({"error": "Failed to download image"}), 400

        image = Image.open(BytesIO(response.content)).convert("RGB")
        model, idx_to_class = load_model(product)  # lowercase to match file

        img_tensor = transform(image).unsqueeze(0).to(device)

        with torch.no_grad():
            outputs = model(img_tensor)
            _, pred = torch.max(outputs, 1)

        predicted_class = idx_to_class[pred.item()]
        suggested_action = action_map.get(predicted_class, "Unknown")

        return jsonify({
            "predicted_class": predicted_class,
            "suggestion": suggested_action
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=8000)
