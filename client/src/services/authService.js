import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const auth = axios.create({ baseURL: `${BASE_URL}/auth` });

export function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(token) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

/**
 * Decode the JWT payload without verifying the signature.
 * Used only for reading expiry and basic user info client-side.
 * The server always re-verifies the signature on every protected request.
 */
export function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    // atob decodes base64; replace handles URL-safe base64 chars
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Returns the stored user from the token payload if the token exists
 * and has not expired yet. Returns null otherwise.
 * This is instant — no network call.
 */
export function getUserFromToken() {
  const token = getToken();
  if (!token) return null;

  const payload = decodeToken(token);
  if (!payload) { clearToken(); return null; }

  // exp is in seconds, Date.now() is in milliseconds
  const isExpired = payload.exp && payload.exp * 1000 < Date.now();
  if (isExpired) { clearToken(); return null; }

  return {
    id: payload.sub,
    name: payload.name || null,
    email: payload.email || null,
  };
}

export async function register(name, email, password) {
  const { data } = await auth.post("/register", { name, email, password });
  saveToken(data.token);
  return data.user;
}

export async function login(email, password) {
  const { data } = await auth.post("/login", { email, password });
  saveToken(data.token);
  return data.user;
}

/**
 * Verify the token with the server and return the full user profile.
 * Returns null silently if the token is rejected (expired/invalid).
 */
export async function getMe() {
  const token = getToken();
  if (!token) return null;
  try {
    const { data } = await auth.get("/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.user;
  } catch {
    clearToken();
    return null;
  }
}

export function logout() {
  clearToken();
}
