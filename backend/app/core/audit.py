import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

AUDIT_DIR = Path("logs")
AUDIT_FILE = AUDIT_DIR / "audit.jsonl"

def write_audit(event: Dict[str, Any]) -> None:
    AUDIT_DIR.mkdir(parents=True, exist_ok=True)

    event = dict(event)
    event["ts"] = datetime.now(timezone.utc).isoformat()

    with AUDIT_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(event, ensure_ascii=False) + "\n")
