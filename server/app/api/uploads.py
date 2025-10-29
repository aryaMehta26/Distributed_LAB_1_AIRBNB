from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends
from typing import List
import os
import uuid
import shutil
from pathlib import Path
from PIL import Image
from app.config import settings
from app.utils.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api", tags=["Uploads"])

# Create upload directory if it doesn't exist
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(exist_ok=True)

# Allowed image extensions (include AVIF)
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif"}

def validate_image(file: UploadFile) -> bool:
    """Validate if the uploaded file is an image"""
    file_extension = Path(file.filename).suffix.lower()
    return file_extension in ALLOWED_EXTENSIONS

def generate_unique_filename(original_filename: str) -> str:
    """Generate a unique filename while preserving the extension"""
    extension = Path(original_filename).suffix
    unique_id = str(uuid.uuid4())
    return f"{unique_id}{extension}"

@router.post("/uploads")
async def upload_image(
    file: UploadFile = File(...)
    # current_user: User = Depends(get_current_user)  # Temporarily disabled for development
):
    """Upload a single image file"""
    # Validate file
    if not validate_image(file):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only images are allowed."
        )
    
    # Check file size (read content to get actual size)
    content = await file.read()
    file_size = len(content)
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size exceeds maximum allowed size ({settings.MAX_FILE_SIZE} bytes)"
        )
    
    # Reset file pointer
    await file.seek(0)
    
    # Generate unique filename
    unique_filename = generate_unique_filename(file.filename)
    file_path = UPLOAD_DIR / unique_filename
    
    try:
        # Save the file
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Optionally, resize/optimize the image (skip AVIF which Pillow may not support)
        if file_path.suffix.lower() != ".avif":
            try:
                img = Image.open(file_path)
                # Resize if too large (max 1920px width)
                if img.width > 1920:
                    ratio = 1920 / img.width
                    new_size = (1920, int(img.height * ratio))
                    img = img.resize(new_size, Image.Resampling.LANCZOS)
                    img.save(file_path, optimize=True, quality=85)
            except Exception:
                # If image processing fails, keep the original
                pass
        
        # Return the URL path
        file_url = f"/uploads/{unique_filename}"
        
        return {
            "url": file_url,
            "filename": unique_filename,
            "original_filename": file.filename,
            "size": file_size
        }
    
    except Exception as e:
        # Clean up if something goes wrong
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload file: {str(e)}"
        )

@router.post("/images")
async def upload_multiple_images(
    files: List[UploadFile] = File(...)
    # current_user: User = Depends(get_current_user)  # Temporarily disabled for development
):
    """Upload multiple image files"""
    if len(files) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum 10 files can be uploaded at once"
        )
    
    uploaded_files = []
    failed_files = []
    
    for file in files:
        try:
            # Validate file
            if not validate_image(file):
                failed_files.append({
                    "filename": file.filename,
                    "error": "Invalid file type"
                })
                continue
            
            # Check file size (read content to get actual size)
            content = await file.read()
            file_size = len(content)
            if file_size > settings.MAX_FILE_SIZE:
                failed_files.append({
                    "filename": file.filename,
                    "error": "File size exceeds limit"
                })
                continue
            
            # Reset file pointer
            await file.seek(0)
            
            # Generate unique filename
            unique_filename = generate_unique_filename(file.filename)
            file_path = UPLOAD_DIR / unique_filename
            
            # Save the file
            with file_path.open("wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Optimize image (skip AVIF which Pillow may not support)
            if file_path.suffix.lower() != ".avif":
                try:
                    img = Image.open(file_path)
                    if img.width > 1920:
                        ratio = 1920 / img.width
                        new_size = (1920, int(img.height * ratio))
                        img = img.resize(new_size, Image.Resampling.LANCZOS)
                        img.save(file_path, optimize=True, quality=85)
                except:
                    pass
            
            file_url = f"/uploads/{unique_filename}"
            uploaded_files.append({
                "url": file_url,
                "filename": unique_filename,
                "original_filename": file.filename
            })
        
        except Exception as e:
            failed_files.append({
                "filename": file.filename,
                "error": str(e)
            })
    
    return {
        "uploaded": uploaded_files,
        "failed": failed_files
    }

@router.delete("/{filename}")
async def delete_uploaded_file(
    filename: str
    # current_user: User = Depends(get_current_user)  # Temporarily disabled for development
):
    """Delete an uploaded file"""
    file_path = UPLOAD_DIR / filename
    
    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    try:
        file_path.unlink()
        return {"message": "File deleted successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete file: {str(e)}"
        )
