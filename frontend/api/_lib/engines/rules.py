"""Platform rules enforced on the server: privacy scrubbing, priority sanity, reserved payload fields, time limits.

These mirror the rules shown to people on /safety and inside the Volentify Mesh app. The server enforces them again
because a phone can run an old app version, and anything that arrives over the mesh is untrusted input.

  * PII scrubbing     Aadhaar, PAN, bank/card and phone numbers are removed from free text before it is stored or
                      relayed (DPDP Act 2023 data minimisation; reports are readable by every phone that relays them).
  * Reserved fields   `official`, `role`, `alert_code`, `automated`, `minimised` can only be set by the server, so a
                      phone cannot make a message look like it came from incident command (DM Act 2005, s.54).
  * Priority sanity   CRITICAL is reserved for life-safety report types; anything else is capped at HIGH.
  * Ghost missions    a mission accepted but not started within MISSION_START_MINUTES returns to the open pool.
  * Retention         free text and exact coordinates of field reports are minimised RETENTION_DAYS after the
                      observation once the incident is closed (or was never linked to one).
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any

MISSION_START_MINUTES = 45
RETENTION_DAYS = 30
MAX_MESSAGE_CHARS = 240

LIFE_SAFETY_TYPES = {"PERSON_TRAPPED", "MEDICAL_EMERGENCY", "FIRE", "FLOOD", "PERSON_MISSING"}
RESERVED_PAYLOAD_KEYS = {"official", "role", "alert_code", "automated", "minimised"}
TEXT_KEYS = ("notes", "note", "message", "location_text", "from")

# Normalize Indic script digits (Devanagari, Bengali, Gujarati, Tamil, Telugu, Kannada, Odia, Gurmukhi, etc.)
# to standard ASCII '0'-'9'. Length is preserved 1:1, so string indices align exactly with the original text.
def to_ascii_digits(text: str) -> str:
    chars: list[str] = []
    for ch in text:
        if ch.isdigit() and not ("0" <= ch <= "9"):
            try:
                chars.append(str(unicodedata.digit(ch)))
            except (ValueError, TypeError):
                chars.append(ch)
        else:
            chars.append(ch)
    return "".join(chars)


# Order matters: bank/card numbers first, then phone numbers, then Aadhaar, then PAN.
# Preceding bank context captures 9-18 digit account numbers without falsely matching casualty counts or pincodes.
_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "card or account number",
        re.compile(
            r"(?i)\b(?:a/?c|account|ac\s*no|khata|khata\s*sankhya|khata\s*no|sankhya|ifsc|bank)\s*(?:no\.?|num(?:ber)?\.?|:|-)?\s*(?P<num>[0-9]{9,18}|[0-9]{3,6}(?:[ -][0-9]{3,6}){1,4})(?!\d)"
        ),
    ),
    (
        "card or account number",
        re.compile(
            r"(?<!\d)(?:[0-9]{13,19}|[0-9]{4}(?:[ -][0-9]{4}){3}(?:[ -][0-9]{1,3})?|[0-9]{4}[ -][0-9]{6}[ -][0-9]{5})(?!\d)"
        ),
    ),
    (
        "phone number",
        re.compile(
            r"(?<![\d+])(?:(?:\+|00)?91[ -]?|0)?[6-9](?:[0-9]{9}|[0-9]{4}[ -][0-9]{5}|[0-9]{2}[ -][0-9]{3}[ -][0-9]{4}|[0-9]{3}[ -][0-9]{3}[ -][0-9]{3})(?!\d)"
        ),
    ),
    (
        "Aadhaar number",
        re.compile(r"(?<!\d)[2-9][0-9]{3}[ -]?[0-9]{4}[ -]?[0-9]{4}(?!\d)"),
    ),
    (
        "PAN",
        re.compile(r"(?<![A-Za-z0-9])[A-Za-z]{5}[0-9]{4}[A-Za-z](?![A-Za-z0-9])"),
    ),
]


def scrub_pii(text: str) -> tuple[str, list[str]]:
    """Replace identity and contact numbers with [removed]. Returns the clean text and what was removed.
    
    Supports Indic script digits across all Indian languages and removes Aadhaar, PAN, phone, and
    bank/card numbers while preserving non-PII numerical tokens (casualty counts, pincodes, dates, times).
    """
    norm = to_ascii_digits(text)
    spans: list[tuple[int, int, str]] = []
    
    for label, pat in _PATTERNS:
        for m in pat.finditer(norm):
            if "num" in pat.groupindex:
                s, e = m.span("num")
            else:
                s, e = m.span()
            # Avoid overlapping removals
            if not any(s < existing_e and e > existing_s for existing_s, existing_e, _ in spans):
                spans.append((s, e, label))
                
    spans.sort(key=lambda x: x[0], reverse=True)
    out = text
    removed: list[str] = []
    for s, e, label in spans:
        out = out[:s] + "[removed]" + out[e:]
        if label not in removed:
            removed.append(label)
    removed.reverse()
    return out, removed


_IMPERSONATION = re.compile(r"volentify|official|incident\s*command|ndma|ndrf|sdma|\bimd\b", re.IGNORECASE)


def clean_payload(payload: dict[str, Any], *, allow_reserved: bool = False) -> dict[str, Any]:
    """Scrub free-text fields and drop server-only keys from a report or message payload.

    A sender name that claims to be Volentify, command or an authority is replaced: only the server may speak
    for them.
    """
    out: dict[str, Any] = {}
    for key, value in payload.items():
        if key in RESERVED_PAYLOAD_KEYS and not allow_reserved:
            continue
        if key in TEXT_KEYS and isinstance(value, str):
            value, _ = scrub_pii(value)
        if key == "from" and isinstance(value, str) and not allow_reserved and _IMPERSONATION.search(value):
            value = "Field team"
        out[key] = value
    return out


def cap_priority(event_type: str, priority: str) -> str:
    if priority == "CRITICAL" and event_type not in LIFE_SAFETY_TYPES:
        return "HIGH"
    return priority
