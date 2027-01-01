import "server-only";
import type { CatalogTitle, Language, TitleKind } from "@/data/catalog";
import { getPool } from "@/lib/server/db";

type TitleRow = {
  id: string; slug: string; kind: TitleKind; title_en: string; title_de: string; description_en: string; description_de: string;
  year: number; rating: string | number; age: string; genres_en: string[]; genres_de: string[]; duration: number | null; seasons: number | null;
  cast_members: string[]; director: string; poster: string; artwork: string;
};

export function rowToTitle(row: TitleRow): CatalogTitle {
  return {
    id: row.id,
    slug: row.slug,
    kind: row.kind,
    title: { en: row.title_en, de: row.title_de },
    description: { en: row.description_en, de: row.description_de },
    year: Number(row.year),
    rating: Number(row.rating).toFixed(1),
    age: row.age,
    genres: { en: row.genres_en, de: row.genres_de },
    ...(row.duration ? { duration: Number(row.duration) } : {}),
    ...(row.seasons ? { seasons: Number(row.seasons) } : {}),
    cast: row.cast_members,
    director: row.director,
    poster: row.poster,
    artwork: row.artwork,
  };
}

export type TitleInput = {
  kind: TitleKind;
  title: Record<Language, string>;
  description: Record<Language, string>;
  year: number;
  rating: string;
  age: string;
  genres: Record<Language, string[]>;
  duration?: number;
  seasons?: number;
  cast: string[];
  director: string;
  poster: string;
  artwork: string;
};

export function parseTitleInput(value: unknown): TitleInput | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const localized = (field: unknown) => field && typeof field === "object" ? field as Record<string, unknown> : {};
  const title = localized(data.title);
  const description = localized(data.description);
  const genres = localized(data.genres);
  const stringField = (field: unknown, max: number) => typeof field === "string" && field.trim().length > 0 && field.trim().length <= max ? field.trim() : null;
  const listField = (field: unknown, maxItems: number, maxLength: number) => Array.isArray(field) && field.length <= maxItems && field.every((item) => typeof item === "string" && item.trim().length > 0 && item.trim().length <= maxLength) ? field.map((item: string) => item.trim()) : null;
  const year = Number(data.year);
  const ratingValue = Number(data.rating);
  const kind = data.kind;
  const duration = Number(data.duration);
  const seasons = Number(data.seasons);
  const titleEn = stringField(title.en, 120);
  const titleDe = stringField(title.de, 120);
  const descEn = stringField(description.en, 4000);
  const descDe = stringField(description.de, 4000);
  const age = stringField(data.age, 12);
  const director = stringField(data.director, 120);
  const poster = stringField(data.poster, 2048);
  const artwork = stringField(data.artwork, 2048);
  const cast = listField(data.cast, 40, 120);
  const genresEn = listField(genres.en, 20, 60);
  const genresDe = listField(genres.de, 20, 60);
  const isSafeImagePath = (path: string | null) => Boolean(path && (path.startsWith("/") || /^https?:\/\//i.test(path)) && !/^\/\//.test(path));
  if ((kind !== "movie" && kind !== "series") || !titleEn || !titleDe || !descEn || !descDe || !age || !director || !cast || !genresEn || !genresDe || !isSafeImagePath(poster) || !isSafeImagePath(artwork)) return null;
  if (!Number.isInteger(year) || year < 1900 || year > 2100 || !Number.isFinite(ratingValue) || ratingValue < 0 || ratingValue > 10) return null;
  if (kind === "movie" && (!Number.isInteger(duration) || duration < 1 || duration > 1000)) return null;
  if (kind === "series" && (!Number.isInteger(seasons) || seasons < 1 || seasons > 100)) return null;
  return {
    kind,
    title: { en: titleEn, de: titleDe },
    description: { en: descEn, de: descDe },
    year,
    rating: ratingValue.toFixed(1),
    age,
    genres: { en: genresEn, de: genresDe },
    ...(kind === "movie" ? { duration } : { seasons }),
    cast,
    director,
    poster: poster!,
    artwork: artwork!,
  };
}

export async function listManagedTitles() {
  const result = await getPool().query<TitleRow>("SELECT * FROM catalog_titles ORDER BY created_at DESC");
  return result.rows.map(rowToTitle);
}

export async function createManagedTitle(id: string, slug: string, data: TitleInput) {
  const result = await getPool().query<TitleRow>(
    `INSERT INTO catalog_titles (id, slug, kind, title_en, title_de, description_en, description_de, year, rating, age, genres_en, genres_de, duration, seasons, cast_members, director, poster, artwork)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING *`,
    [id, slug, data.kind, data.title.en, data.title.de, data.description.en, data.description.de, data.year, data.rating, data.age, data.genres.en, data.genres.de, data.duration ?? null, data.seasons ?? null, data.cast, data.director, data.poster, data.artwork],
  );
  return rowToTitle(result.rows[0]);
}

export async function updateManagedTitle(id: string, data: TitleInput) {
  const result = await getPool().query<TitleRow>(
    `UPDATE catalog_titles SET kind=$2, title_en=$3, title_de=$4, description_en=$5, description_de=$6, year=$7, rating=$8, age=$9,
     genres_en=$10, genres_de=$11, duration=$12, seasons=$13, cast_members=$14, director=$15, poster=$16, artwork=$17, updated_at=now()
     WHERE id=$1 RETURNING *`,
    [id, data.kind, data.title.en, data.title.de, data.description.en, data.description.de, data.year, data.rating, data.age, data.genres.en, data.genres.de, data.duration ?? null, data.seasons ?? null, data.cast, data.director, data.poster, data.artwork],
  );
  return result.rows[0] ? rowToTitle(result.rows[0]) : null;
}

export async function deleteManagedTitle(id: string) {
  const result = await getPool().query("DELETE FROM catalog_titles WHERE id=$1", [id]);
  return result.rowCount === 1;
}
