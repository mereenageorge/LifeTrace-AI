
from PIL import Image
from io import BytesIO
from pathlib import Path
import uuid


ALLOWED_FORMATS = ["JPEG", "PNG", "WEBP"]


def validate_image(image_bytes: bytes):

    try:
        image = Image.open(BytesIO(image_bytes))

        if image.format not in ALLOWED_FORMATS:
            return False

        image.verify()

        return True

    except Exception:
        return False
def save_image(image_bytes: bytes):

    image = Image.open(BytesIO(image_bytes))

    extension = {
        "JPEG": ".jpg",
        "PNG": ".png",
        "WEBP": ".webp"
    }

    file_extension = extension[image.format]

    filename = f"{uuid.uuid4()}{file_extension}"

    upload_folder = Path("uploads")
    upload_folder.mkdir(exist_ok=True)

    file_path = upload_folder / filename

    with open(file_path, "wb") as file:
        file.write(image_bytes)

    return str(file_path)