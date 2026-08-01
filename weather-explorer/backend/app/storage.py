"""S3 storage client. Swap this module for a GCS implementation if preferred —
the route layer only depends on the three functions below, so the storage
backend is isolated behind this file (see README for the GCS variant notes).
"""
import json
import os
from datetime import datetime

import boto3
from botocore.exceptions import ClientError
from fastapi import HTTPException

BUCKET_NAME = os.environ["S3_BUCKET_NAME"]
AWS_REGION = os.environ.get("AWS_REGION", "us-east-1")

_s3 = boto3.client("s3", region_name=AWS_REGION)


def build_file_name(lat: float, lon: float, start: str, end: str) -> str:
    timestamp = datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    return f"weather_{lat}_{lon}_{start}_{end}_{timestamp}.json"


def upload_json(file_name: str, payload: dict) -> None:
    body = json.dumps(payload).encode("utf-8")
    try:
        _s3.put_object(
            Bucket=BUCKET_NAME,
            Key=file_name,
            Body=body,
            ContentType="application/json",
        )
    except ClientError as exc:
        raise HTTPException(status_code=500, detail=f"failed to store file: {exc}")


def list_files() -> list[dict]:
    files = []
    paginator = _s3.get_paginator("list_objects_v2")
    try:
        for page in paginator.paginate(Bucket=BUCKET_NAME):
            for obj in page.get("Contents", []):
                files.append(
                    {
                        "name": obj["Key"],
                        "size": obj["Size"],
                        "created_at": obj["LastModified"].isoformat(),
                    }
                )
    except ClientError as exc:
        raise HTTPException(status_code=500, detail=f"failed to list files: {exc}")

    files.sort(key=lambda f: f["created_at"], reverse=True)
    return files


def get_file_content(file_name: str) -> dict:
    try:
        obj = _s3.get_object(Bucket=BUCKET_NAME, Key=file_name)
    except ClientError as exc:
        error_code = exc.response.get("Error", {}).get("Code")
        if error_code in ("NoSuchKey", "404"):
            raise HTTPException(status_code=404, detail="not found")
        raise HTTPException(status_code=500, detail=f"failed to fetch file: {exc}")

    return json.loads(obj["Body"].read())
