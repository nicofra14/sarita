import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Persist a per-visitor session id in localStorage
const SESSION_KEY = "landing_session_id";
export const getSessionId = () => {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id =
        (crypto?.randomUUID && crypto.randomUUID()) ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch (_e) {
    return "anonymous";
  }
};

// Fire-and-forget event tracker. Fails silently to never break UX.
export const trackEvent = (type) => {
  try {
    axios
      .post(`${API}/events`, { type, session_id: getSessionId() })
      .catch(() => {});
  } catch (_e) {
    /* noop */
  }
};

export { API, BACKEND_URL };
