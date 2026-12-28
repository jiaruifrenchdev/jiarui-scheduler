"""Supabase Storage REST helpers.

Talks to the Storage HTTP API directly with the service-role key, rather than
going through supabase-py's storage client, so this works uniformly whether
get_service_client() returns the real supabase-py Client or the
RawSupabaseClient fallback (see app.supabase_client) — both of those only
cover table operations, not storage.
"""

from __future__ import annotations

from urllib.parse import quote

import httpx

from app.config import get_settings


def _encode_path(path: str) -> str:
    return "/".join(quote(segment, safe="") for segment in path.split("/"))


def _storage_headers(extra: dict[str, str] | None = None) -> dict[str, str]:
    settings = get_settings()
    headers = {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
    }
    if extra:
        headers.update(extra)
    return headers


def _storage_url(path: str) -> str:
    settings = get_settings()
    return f"{settings.supabase_url.rstrip('/')}/storage/v1{path}"


def upload_object(bucket: str, path: str, content: bytes, content_type: str) -> None:
    """Upload bytes to a Storage bucket at `path`, overwriting if present."""
    response = httpx.post(
        _storage_url(f"/object/{bucket}/{_encode_path(path)}"),
        headers=_storage_headers({"Content-Type": content_type, "x-upsert": "true"}),
        content=content,
        timeout=60.0,
    )
    response.raise_for_status()


def remove_object(bucket: str, path: str) -> None:
    """Delete a file from a Storage bucket."""
    response = httpx.request(
        "DELETE",
        _storage_url(f"/object/{bucket}"),
        headers=_storage_headers({"Content-Type": "application/json"}),
        json={"prefixes": [path]},
        timeout=30.0,
    )
    response.raise_for_status()


def create_signed_url(bucket: str, path: str, expires_in: int = 3600) -> str:
    """Return a time-limited signed URL for downloading a private object."""
    response = httpx.post(
        _storage_url(f"/object/sign/{bucket}/{_encode_path(path)}"),
        headers=_storage_headers({"Content-Type": "application/json"}),
        json={"expiresIn": expires_in},
        timeout=30.0,
    )
    response.raise_for_status()
    signed_url = response.json()["signedURL"]
    return _storage_url(signed_url)
