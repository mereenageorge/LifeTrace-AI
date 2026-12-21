
from fastapi import APIRouter, UploadFile, File, HTTPException

from services.image_service import validate_image, save_image

router = APIRouter(
    prefix="/images",
    tags=["Images"]
)


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):

    image_bytes = await file.read()

    if not validate_image(image_bytes):
        raise HTTPException(
            status_code=400,
            detail="Invalid image. Upload JPEG, PNG or WEBP."
        )

    image_path = save_image(image_bytes)

    return {
        "message": "Image uploaded successfully!",
        "image_path": image_path
    }
