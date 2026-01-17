from typing import Dict
from threading import Lock

_scores: Dict[str, int] = {}
_lock = Lock()

def get_score(user_key: str) -> int:
    with _lock:
        return _scores.get(user_key, 0)

def add_score(user_key: str, delta: int) -> int:
    with _lock:
        _scores[user_key] = _scores.get(user_key, 0) + int(delta)
        return _scores[user_key]
