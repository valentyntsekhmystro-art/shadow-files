import hashlib, hmac, json, time
from urllib.parse import parse_qsl
from jose import jwt, JWTError
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.config import settings

ALGORITHM = "HS256"
bearer = HTTPBearer(auto_error=False)

def create_access_token(player_id: str) -> str:
    return jwt.encode({"sub": player_id, "iat": int(time.time())}, settings.app_secret, algorithm=ALGORITHM)

def current_player(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    if not credentials:
        raise HTTPException(401, "Authentication required")
    try:
        payload = jwt.decode(credentials.credentials, settings.app_secret, algorithms=[ALGORITHM])
        return payload["sub"]
    except (JWTError, KeyError):
        raise HTTPException(401, "Invalid or expired session")

def validate_telegram_init_data(init_data: str) -> dict:
    if not settings.bot_token:
        raise HTTPException(503, "Telegram bot is not configured")
    values = dict(parse_qsl(init_data, keep_blank_values=True))
    received_hash = values.pop("hash", None)
    if not received_hash:
        raise HTTPException(401, "Missing Telegram signature")
    auth_date = int(values.get("auth_date", "0"))
    if abs(int(time.time()) - auth_date) > settings.telegram_auth_max_age_seconds:
        raise HTTPException(401, "Telegram session expired")
    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(values.items()))
    secret_key = hmac.new(b"WebAppData", settings.bot_token.encode(), hashlib.sha256).digest()
    calculated = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(calculated, received_hash):
        raise HTTPException(401, "Invalid Telegram signature")
    if "user" not in values:
        raise HTTPException(401, "Telegram user data missing")
    return json.loads(values["user"])
