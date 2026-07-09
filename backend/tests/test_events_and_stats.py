"""Backend tests for /api/events and /api/stats analytics feature."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://verify-access-math.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "SaritaMoraOnlyfans2006#")

VALID_EVENT_TYPES = [
    "page_view",
    "math_passed",
    "gate_passed",
    "gate_failed",
    "cta_onlyfans_click",
    "cta_tips_click",
    "cta_telegram_click",
    "cta_whatsapp_click",
]


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---- Events endpoint ----

@pytest.mark.parametrize("event_type", VALID_EVENT_TYPES)
def test_create_event_valid_types(session, event_type):
    sid = f"TEST_{uuid.uuid4()}"
    resp = session.post(f"{API}/events", json={"type": event_type, "session_id": sid})
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    data = resp.json()
    assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
    assert data["type"] == event_type
    assert data["session_id"] == sid
    assert "timestamp" in data


def test_create_event_invalid_type_returns_400(session):
    resp = session.post(f"{API}/events", json={"type": "foo", "session_id": "TEST_bad"})
    assert resp.status_code == 400, f"Expected 400 for invalid type, got {resp.status_code}: {resp.text}"


def test_create_event_missing_session_id_ok(session):
    """session_id is optional in the model."""
    resp = session.post(f"{API}/events", json={"type": "page_view"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["type"] == "page_view"


# ---- Stats endpoint ----

def test_stats_without_token_returns_401(session):
    resp = requests.get(f"{API}/stats")
    assert resp.status_code == 401


def test_stats_with_wrong_token_returns_401(session):
    resp = requests.get(f"{API}/stats", headers={"X-Admin-Token": "wrong-token"})
    assert resp.status_code == 401
    resp2 = requests.get(f"{API}/stats", params={"token": "wrong-token"})
    assert resp2.status_code == 401


def test_stats_with_header_token_returns_200(session):
    resp = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN})
    assert resp.status_code == 200
    data = resp.json()
    # Structure checks
    assert set(["totals", "conversion", "recent_events"]).issubset(data.keys())
    # All 8 totals keys must be present (page_views, math_passed, gate_passed, gate_failed, + 4 CTA click counters)
    expected_totals_keys = {
        "page_views", "math_passed", "gate_passed", "gate_failed",
        "cta_onlyfans_click", "cta_tips_click", "cta_telegram_click", "cta_whatsapp_click",
    }
    assert expected_totals_keys.issubset(set(data["totals"].keys())), (
        f"Missing totals keys: {expected_totals_keys - set(data['totals'].keys())}"
    )
    for k in expected_totals_keys:
        assert isinstance(data["totals"][k], int), f"{k} must be int, got {type(data['totals'][k])}"
    # All 8 conversion keys must be present (7 pcts + ratio)
    expected_conversion_keys = {
        "views_to_math_pct", "math_to_confirmed_pct", "views_to_passed_pct",
        "passed_to_onlyfans_pct", "passed_to_tips_pct",
        "passed_to_telegram_pct", "passed_to_whatsapp_pct",
        "onlyfans_vs_tips_ratio",
    }
    assert expected_conversion_keys.issubset(set(data["conversion"].keys())), (
        f"Missing conversion keys: {expected_conversion_keys - set(data['conversion'].keys())}"
    )
    assert isinstance(data["recent_events"], list)
    assert len(data["recent_events"]) <= 50


def test_stats_range_object_present(session):
    """/api/stats must include a 'range' object with first_event, last_event, server_now (ISO strings)."""
    # Ensure at least one event exists so first/last are populated
    session.post(f"{API}/events", json={"type": "page_view", "session_id": "TEST_range_seed"})
    resp = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN})
    assert resp.status_code == 200
    data = resp.json()
    assert "range" in data, "Response missing 'range' key"
    r = data["range"]
    assert set(["first_event", "last_event", "server_now"]).issubset(set(r.keys()))
    # server_now must always be a valid ISO string
    assert isinstance(r["server_now"], str) and len(r["server_now"]) > 0
    # Basic ISO 8601 sanity: contains 'T' and either '+' or 'Z' or offset — datetime.fromisoformat will accept it
    from datetime import datetime as _dt
    _dt.fromisoformat(r["server_now"].replace("Z", "+00:00"))
    # first_event and last_event should also be ISO strings when events exist
    assert r["first_event"] is not None
    assert r["last_event"] is not None
    _dt.fromisoformat(r["first_event"].replace("Z", "+00:00"))
    _dt.fromisoformat(r["last_event"].replace("Z", "+00:00"))
    # last_event should be >= first_event
    assert r["last_event"] >= r["first_event"]


def test_stats_recent_events_limit_50(session):
    """recent_events list must return up to 50 items (was 20 previously)."""
    resp = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN})
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data["recent_events"], list)
    assert len(data["recent_events"]) <= 50
    # Each event should have type + timestamp
    for ev in data["recent_events"]:
        assert "type" in ev
        assert "timestamp" in ev


def test_stats_with_query_token_returns_200(session):
    resp = requests.get(f"{API}/stats", params={"token": ADMIN_TOKEN})
    assert resp.status_code == 200
    data = resp.json()
    assert "totals" in data


def test_stats_page_views_delta_after_event(session):
    """Post a page_view and verify counter increments."""
    before = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    before_pv = before["totals"]["page_views"]

    r = session.post(f"{API}/events", json={"type": "page_view", "session_id": "TEST_delta"})
    assert r.status_code == 200

    after = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    after_pv = after["totals"]["page_views"]
    assert after_pv == before_pv + 1, f"Expected page_views to increment by 1: before={before_pv}, after={after_pv}"


def test_stats_math_passed_delta_after_event(session):
    """Post a math_passed event and verify counter increments and new conversion pct is present."""
    before = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    before_mp = before["totals"]["math_passed"]

    r = session.post(f"{API}/events", json={"type": "math_passed", "session_id": "TEST_math_delta"})
    assert r.status_code == 200

    after = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    after_mp = after["totals"]["math_passed"]
    assert after_mp == before_mp + 1
    # New conversion fields must exist and be numeric
    assert isinstance(after["conversion"]["views_to_math_pct"], (int, float))
    assert isinstance(after["conversion"]["math_to_confirmed_pct"], (int, float))


def test_stats_recent_events_reflect_latest(session):
    unique_sid = f"TEST_recent_{uuid.uuid4()}"
    r = session.post(f"{API}/events", json={"type": "cta_onlyfans_click", "session_id": unique_sid})
    assert r.status_code == 200
    data = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    # The just-posted event should be in the top-of-list recent events
    session_ids = [ev.get("session_id") for ev in data["recent_events"]]
    assert unique_sid in session_ids


def test_stats_telegram_delta_after_event(session):
    """Post a cta_telegram_click and verify the aggregated counter + conversion pct exist."""
    before = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    before_tg = before["totals"]["cta_telegram_click"]

    r = session.post(f"{API}/events", json={"type": "cta_telegram_click", "session_id": "TEST_tg_delta"})
    assert r.status_code == 200

    after = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    after_tg = after["totals"]["cta_telegram_click"]
    assert after_tg == before_tg + 1, f"telegram totals did not increment: {before_tg}->{after_tg}"
    assert "passed_to_telegram_pct" in after["conversion"]
    assert isinstance(after["conversion"]["passed_to_telegram_pct"], (int, float))


def test_stats_whatsapp_delta_after_event(session):
    """Post a cta_whatsapp_click and verify aggregated counter + conversion pct."""
    before = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    before_wa = before["totals"]["cta_whatsapp_click"]

    r = session.post(f"{API}/events", json={"type": "cta_whatsapp_click", "session_id": "TEST_wa_delta"})
    assert r.status_code == 200

    after = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN}).json()
    after_wa = after["totals"]["cta_whatsapp_click"]
    assert after_wa == before_wa + 1, f"whatsapp totals did not increment: {before_wa}->{after_wa}"
    assert "passed_to_whatsapp_pct" in after["conversion"]
    assert isinstance(after["conversion"]["passed_to_whatsapp_pct"], (int, float))


# ---- Date range filter tests (iteration 10) ----

def test_stats_filter_out_of_range_returns_zero_clicks(session):
    """Filter with a range known to have zero events (2020) returns zero click totals."""
    resp = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": ADMIN_TOKEN},
        params={"start": "2020-01-01", "end": "2020-12-31"},
    )
    assert resp.status_code == 200
    data = resp.json()
    for k in ("cta_onlyfans_click", "cta_tips_click", "cta_telegram_click", "cta_whatsapp_click"):
        assert data["totals"][k] == 0, f"Expected 0 for {k} in 2020 range, got {data['totals'][k]}"
    # range.filter_start / filter_end reflect the request
    r = data["range"]
    assert r["filter_start"] == "2020-01-01"
    assert r["filter_end"] == "2020-12-31"
    # no events in that range => first/last should be None
    assert r["first_event"] is None
    assert r["last_event"] is None


def test_stats_no_filter_returns_null_filter_fields(session):
    """/api/stats without filters returns filter_start=None, filter_end=None but populated totals."""
    resp = requests.get(f"{API}/stats", headers={"X-Admin-Token": ADMIN_TOKEN})
    assert resp.status_code == 200
    data = resp.json()
    r = data["range"]
    assert r["filter_start"] is None
    assert r["filter_end"] is None


def test_stats_filter_start_only(session):
    """Passing only `start` filters events >= start. Using far-future start yields zero counts."""
    resp = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": ADMIN_TOKEN},
        params={"start": "2099-01-01"},
    )
    assert resp.status_code == 200
    data = resp.json()
    for k in ("cta_onlyfans_click", "cta_tips_click", "cta_telegram_click", "cta_whatsapp_click"):
        assert data["totals"][k] == 0
    assert data["range"]["filter_start"] == "2099-01-01"
    assert data["range"]["filter_end"] is None


def test_stats_filter_end_only_extends_to_end_of_day(session):
    """Passing only `end` (bare YYYY-MM-DD) filters events <= end (extended to 23:59:59)."""
    # Post an onlyfans click NOW - it should be included when end = today
    from datetime import datetime as _dt, timezone as _tz
    today = _dt.now(_tz.utc).strftime("%Y-%m-%d")
    r = session.post(f"{API}/events", json={"type": "cta_onlyfans_click", "session_id": "TEST_end_only"})
    assert r.status_code == 200

    resp = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": ADMIN_TOKEN},
        params={"end": today},
    )
    assert resp.status_code == 200
    data = resp.json()
    # There must be at least one onlyfans click included
    assert data["totals"]["cta_onlyfans_click"] >= 1
    assert data["range"]["filter_start"] is None
    assert data["range"]["filter_end"] == today


def test_stats_filter_today_range_includes_new_event(session):
    """Post a fresh click, then filter with start=end=today: the just-inserted click is in totals."""
    from datetime import datetime as _dt, timezone as _tz
    today = _dt.now(_tz.utc).strftime("%Y-%m-%d")

    before = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": ADMIN_TOKEN},
        params={"start": today, "end": today},
    ).json()
    before_tg = before["totals"]["cta_telegram_click"]

    r = session.post(f"{API}/events", json={"type": "cta_telegram_click", "session_id": "TEST_today_range"})
    assert r.status_code == 200

    after = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": ADMIN_TOKEN},
        params={"start": today, "end": today},
    ).json()
    after_tg = after["totals"]["cta_telegram_click"]
    assert after_tg == before_tg + 1, (
        f"telegram in today-range did not increment: {before_tg}->{after_tg}"
    )
    assert after["range"]["filter_start"] == today
    assert after["range"]["filter_end"] == today


def test_stats_invalid_token_ignored_regardless_of_filters(session):
    """Invalid ADMIN_TOKEN still returns 401 even when start/end are supplied."""
    resp = requests.get(
        f"{API}/stats",
        headers={"X-Admin-Token": "wrong-token"},
        params={"start": "2020-01-01", "end": "2020-12-31"},
    )
    assert resp.status_code == 401
