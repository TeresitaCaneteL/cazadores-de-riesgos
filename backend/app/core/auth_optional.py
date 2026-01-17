from fastapi import Request
from app.core.security import decode_token

def get_optional_user(request: Request):
    auth = request.headers.get("authorization")
    if not auth:
        return None
    parts = auth.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    payload = decode_token(parts[1])
    if not payload:
        return None
    return {"username": payload.get("sub"), "role": payload.get("role")}
