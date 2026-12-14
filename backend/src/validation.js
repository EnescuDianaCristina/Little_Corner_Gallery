export const VIZIBILITATI = ["Public", "Private", "Shared"];
const TITLU_MAX = 100;
const CATEGORIE_MAX = 50;

function parseFavorit(value) {
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return null;
}

function parseCategorieId(value) {
  if (value === undefined || value === null || value === "" || value === "null") {
    return null;
  }
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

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

  if (body.descriere !== undefined) {
    const d = typeof body.descriere === "string" ? body.descriere.trim() : "";
    date.descriere = d === "" ? null : d;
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
    const fav = parseFavorit(body.favorit);
    if (fav === null) {
      erori.push("favorit trebuie să fie true sau false");
    } else {
      date.favorit = fav;
    }
  } else if (!partial) {
    date.favorit = false;
  }

  if (!partial || body.categorie_id !== undefined) {
    const c = parseCategorieId(body.categorie_id);
    if (c === undefined) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  return { erori, date };
}

export function valideazaCategorie(body) {
  const erori = [];
  const date = {};

  if (typeof body.nume !== "string" || body.nume.trim() === "") {
    erori.push("numele categoriei este obligatoriu");
  } else if (body.nume.trim().length > CATEGORIE_MAX) {
    erori.push(`numele categoriei are maximum ${CATEGORIE_MAX} de caractere`);
  } else {
    date.nume = body.nume.trim();
  }

  return { erori, date };
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
