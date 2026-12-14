// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "photogallery_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Funcție comună: trimite JSON sau FormData și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }

  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Poze și categorii
export function fetchPoze() {
  return request("/poze");
}

export function fetchPoza(id) {
  return request(`/poze/${id}`);
}

function toPozaFormData(poza) {
  const fd = new FormData();
  if (poza.titlu !== undefined) fd.append("titlu", poza.titlu);
  if (poza.descriere !== undefined) fd.append("descriere", poza.descriere ?? "");
  if (poza.vizibilitate !== undefined) fd.append("vizibilitate", poza.vizibilitate);
  if (poza.favorit !== undefined) fd.append("favorit", String(Boolean(poza.favorit)));
  if (poza.categorie_id !== undefined) {
    fd.append("categorie_id", poza.categorie_id === null ? "" : String(poza.categorie_id));
  }
  if (poza.imagine instanceof File) {
    fd.append("image", poza.imagine);
  }
  return fd;
}

export function createPoza(poza) {
  return request("/poze", {
    method: "POST",
    body: toPozaFormData(poza),
  });
}

export function updatePoza(id, modificari) {
  const hasFile = modificari.imagine instanceof File;
  return request(`/poze/${id}`, {
    method: "PATCH",
    body: hasFile ? toPozaFormData(modificari) : JSON.stringify(modificari),
  });
}

export function deletePoza(id) {
  return request(`/poze/${id}`, {
    method: "DELETE",
  });
}

export function fetchCategorii() {
  return request("/categorii");
}

export function createCategorie(nume) {
  return request("/categorii", {
    method: "POST",
    body: JSON.stringify({ nume }),
  });
}