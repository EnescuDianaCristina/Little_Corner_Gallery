export const VIZIBILITATI = ["Public", "Private", "Shared"];
const TITLU_MAX = 100;

export function valideazaPoza(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.vizibilitate !== undefined) {
    const v = body.vizibilitate ?? "Public";
    if (!VIZIBILITATI.includes(v)) {
      erori.push(`vizibilitate trebuie să fie una din: ${VIZIBILITATI.join(", ")}`);
    } else {
      date.vizibilitate = v;
    }
  }

  if (body.favorit !== undefined) {
    if (typeof body.favorit !== "boolean") {
      erori.push("favorit trebuie să fie true sau false");
    } else {
      date.favorit = body.favorit;
    }
  } else if (!partial) {
    date.favorit = false;
  }

  if (!partial || body.categorie_id !== undefined) {
    const c = body.categorie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  return { erori, date };
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}