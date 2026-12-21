
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from services.clip_service import find_matching_images
from database.connection import get_db
from models.object import Object
from schemas.object import ObjectCreate

router = APIRouter(
    prefix="/objects",
    tags=["Objects"]
)


# API 1: Create an object
@router.post("/")
def create_object(
    object_data: ObjectCreate,
    db: Session = Depends(get_db)
):
    new_object = Object(
        title=object_data.title,
        description=object_data.description,
        category=object_data.category,
        listing_type=object_data.listing_type,
        location=object_data.location,
        image_path=object_data.image_path,
        email=str(object_data.email) if object_data.email else None
    )

    db.add(new_object)
    db.commit()
    db.refresh(new_object)

    return {
        "message": "Object submitted successfully!",
        "object_id": new_object.id,
        "title": new_object.title
    }


# API 2: Get all objects (newest first)
@router.get("/")
def get_objects(db: Session = Depends(get_db)):
    objects = (
        db.query(Object)
        .order_by(Object.created_at.desc())
        .all()
    )

    return objects


# API 3: Find matching objects using AI
@router.get("/match/{object_id}")
def match_object(
    object_id: int,
    db: Session = Depends(get_db)
):
    target = db.query(Object).filter(
        Object.id == object_id
    ).first()

    if target is None:
        raise HTTPException(
            status_code=404,
            detail="Object not found"
        )

    if not target.image_path:
        raise HTTPException(
            status_code=400,
            detail="This object has no image"
        )

    opposite_type = (
        "Found" if target.listing_type == "Lost" else "Lost"
    )

    other_objects = db.query(Object).filter(
        Object.id != object_id,
        Object.listing_type == opposite_type,
        Object.image_path.isnot(None)
    ).all()

    image_list = [
        obj.image_path for obj in other_objects
    ]

    matches = find_matching_images(
        target.image_path,
        image_list
    )

    SIMILARITY_THRESHOLD = 0.75

    matches = [
        match for match in matches
        if match["similarity"] >= SIMILARITY_THRESHOLD
    ]

    for match in matches:
        matched_object = next(
            obj for obj in other_objects
            if obj.image_path == match["image"]
        )

        match["object_id"] = matched_object.id
        match["title"] = matched_object.title
        match["description"] = matched_object.description
        match["category"] = matched_object.category
        match["location"] = matched_object.location
        match["listing_type"] = matched_object.listing_type

    if not matches:
        return {
            "target_object": target.title,
            "message": "No matching objects found.",
            "matches": []
        }

    return {
        "target_object": target.title,
        "message": "Matching objects found successfully!",
        "matches": matches
    }

# API 4: Get contact email for an item
@router.get("/contact/{object_id}")
def get_contact_email(
    object_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(Object).filter(
        Object.id == object_id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Object not found"
        )

    if not item.email:
        return {
            "message": "No contact email provided.",
            "email": None
        }

    return {
        "email": item.email
    }
