import boto3
from botocore.client import Config
from app.core.config import settings

def get_s3_client():
    return boto3.client(
        "s3",
        endpoint_url=settings.MINIO_ENDPOINT,
        aws_access_key_id=settings.MINIO_ROOT_USER,
        aws_secret_access_key=settings.MINIO_ROOT_PASSWORD,
        config=Config(signature_version="s3v4"),
    )

def upload_file_to_s3(file_bytes: bytes, filename: str, content_type: str) -> str:
    s3 = get_s3_client()
    bucket = settings.MINIO_BUCKET
    
    # Ensure bucket exists
    try:
        s3.head_bucket(Bucket=bucket)
    except Exception:
        s3.create_bucket(Bucket=bucket)

    s3.put_object(
        Bucket=bucket,
        Key=filename,
        Body=file_bytes,
        ContentType=content_type,
    )
    
    # Construct public URL
    ext_endpoint = settings.MINIO_EXTERNAL_ENDPOINT.rstrip("/")
    return f"{ext_endpoint}/{bucket}/{filename}"
