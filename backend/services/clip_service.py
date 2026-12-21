
from transformers import CLIPModel, CLIPProcessor
from PIL import Image
import torch

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading CLIP model...")

processor = CLIPProcessor.from_pretrained(MODEL_NAME)

model = CLIPModel.from_pretrained(MODEL_NAME)

model.eval()

print("CLIP model loaded successfully!")


def generate_image_embedding(image_path):

    image = Image.open(image_path).convert("RGB")

    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    with torch.no_grad():

        outputs = model.vision_model(**inputs)
        image_features = model.visual_projection(
            outputs.pooler_output
        )

    image_features = image_features / image_features.norm(
        p=2, dim=-1, keepdim=True
    )

    return image_features.squeeze().tolist()

def calculate_similarity(embedding1, embedding2):

    tensor1 = torch.tensor(embedding1)

    tensor2 = torch.tensor(embedding2)

    similarity = torch.dot(tensor1, tensor2)

    return float(similarity)
def find_matching_images(target_image, image_list):
    target_embedding = generate_image_embedding(target_image)

    results = []

    for image_path in image_list:
        image_embedding = generate_image_embedding(image_path)

        score = calculate_similarity(
            target_embedding,
            image_embedding
        )

        results.append({
            "image": image_path,
            "similarity": score
        })

    results.sort(
        key=lambda x: x["similarity"],
        reverse=True
    )

    return results
