export const LOCAL_PROJECT_FORMAT_VERSION = 1 as const;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type LocalProjectReadResult<T> =
  | { status: "missing" }
  | { status: "ok"; project: T }
  | { status: "error"; error: Error };

export type LocalProjectWriteResult = { status: "ok" } | { status: "error"; error: Error };

function toError(error: unknown, fallback: string): Error {
  return error instanceof Error ? error : new Error(fallback, { cause: error });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Lit une enveloppe versionnée; le validateur métier est facultatif mais conseillé. */
export function readLocalProject<T>(
  storage: StorageLike,
  key: string,
  validate?: (value: unknown) => value is T,
): LocalProjectReadResult<T> {
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch (error) {
    return { status: "error", error: toError(error, "Impossible de lire le stockage local.") };
  }

  if (raw === null) return { status: "missing" };

  try {
    const decoded: unknown = JSON.parse(raw);
    if (!isRecord(decoded) || decoded.version !== LOCAL_PROJECT_FORMAT_VERSION || !("project" in decoded)) {
      throw new Error("Le format du projet local est invalide ou incompatible.");
    }
    if (validate && !validate(decoded.project)) {
      throw new Error("Les données locales ne respectent pas le contrat du projet.");
    }
    return { status: "ok", project: decoded.project as T };
  } catch (error) {
    return { status: "error", error: toError(error, "Impossible de désérialiser le projet local.") };
  }
}

/** Écrit atomiquement au niveau applicatif : sérialise avant d’appeler setItem. */
export function writeLocalProject<T>(storage: StorageLike, key: string, project: T): LocalProjectWriteResult {
  let serialized: string | undefined;
  try {
    serialized = JSON.stringify({ version: LOCAL_PROJECT_FORMAT_VERSION, project }, (_property, value: unknown) => {
      if (value === undefined || typeof value === "function" || typeof value === "symbol") {
        throw new TypeError("Le projet contient une valeur qui ne peut pas être représentée en JSON.");
      }
      if (typeof value === "number" && !Number.isFinite(value)) {
        throw new TypeError("Les nombres du projet doivent être finis.");
      }
      return value;
    });
    if (typeof serialized !== "string") {
      throw new Error("Le projet ne peut pas être sérialisé en JSON.");
    }
  } catch (error) {
    return { status: "error", error: toError(error, "Impossible de sérialiser le projet local.") };
  }

  try {
    storage.setItem(key, serialized);
    return { status: "ok" };
  } catch (error) {
    return { status: "error", error: toError(error, "Impossible d’enregistrer le projet local.") };
  }
}

export function removeLocalProject(storage: StorageLike, key: string): LocalProjectWriteResult {
  try {
    storage.removeItem(key);
    return { status: "ok" };
  } catch (error) {
    return { status: "error", error: toError(error, "Impossible de supprimer le projet local.") };
  }
}
