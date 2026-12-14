if (!res.ok) {
  const body = await res.json().catch(() => ({}));
  throw new Error(body.error || `Eroare server: ${res.status}`);
}