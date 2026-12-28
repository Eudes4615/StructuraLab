import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { readLocalProject, removeLocalProject, writeLocalProject, type StorageLike } from "./localProjectStorage";

export type LocalProjectStatus = "loading" | "ready" | "error";

export interface UseLocalProjectResult<T> {
  project: T;
  setProject: Dispatch<SetStateAction<T>>;
  status: LocalProjectStatus;
  error: Error | null;
  /** Force une sauvegarde, notamment après correction explicite d’un projet local invalide. */
  save: () => boolean;
  /** Supprime la copie locale et revient au projet initial fourni au hook. */
  reset: () => boolean;
}

const DEFAULT_STORAGE_KEY = "structuralab:local-project:v1";

function browserStorage(): StorageLike {
  if (typeof window === "undefined") throw new Error("Le stockage local n’est pas disponible côté serveur.");
  return window.localStorage;
}

function asError(value: unknown): Error {
  return value instanceof Error ? value : new Error("Erreur inconnue du stockage local.", { cause: value });
}

/**
 * Persiste un projet fourni par l’application dans localStorage.
 * L’accès à window est reporté à useEffect pour préserver le rendu SSR.
 */
export function useLocalProject<T>(
  initialProject: T,
  storageKey = DEFAULT_STORAGE_KEY,
  storageOverride?: StorageLike,
  validate?: (value: unknown) => value is T,
): UseLocalProjectResult<T> {
  const [project, setProject] = useState<T>(initialProject);
  const [status, setStatus] = useState<LocalProjectStatus>("loading");
  const [error, setError] = useState<Error | null>(null);
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const initialProjectRef = useRef(initialProject);
  const validateRef = useRef(validate);
  initialProjectRef.current = initialProject;
  validateRef.current = validate;

  const getStorage = useCallback((): StorageLike => storageOverride ?? browserStorage(), [storageOverride]);
  const storageResolverRef = useRef(getStorage);
  const storageResolverChanged = storageResolverRef.current !== getStorage;

  useEffect(() => {
    // L’effet d’écriture du même commit doit voir que sa cible vient de changer.
    storageResolverRef.current = getStorage;
    setHydratedKey(null);
    setStatus("loading");
    setError(null);

    let storage: StorageLike;
    try {
      storage = getStorage();
    } catch (caught) {
      setProject(initialProjectRef.current);
      setError(asError(caught));
      setStatus("error");
      return;
    }

    const result = readLocalProject<T>(storage, storageKey, validateRef.current);
    if (result.status === "ok") {
      setProject(result.project);
      setHydratedKey(storageKey);
      setError(null);
      setStatus("ready");
    } else if (result.status === "missing") {
      setProject(initialProjectRef.current);
      setHydratedKey(storageKey);
      setError(null);
      setStatus("ready");
    } else {
      // Ne pas écraser silencieusement une sauvegarde illisible; l’appelant peut corriger puis save().
      setProject(initialProjectRef.current);
      setError(result.error);
      setStatus("error");
    }
  }, [getStorage, storageKey]);

  useEffect(() => {
    // L’état de la première render est ignoré : l’effet de lecture peut restaurer un autre projet.
    // Après un changement de stockage, ne pas écrire l’ancien projet avant la nouvelle lecture.
    if (storageResolverChanged || hydratedKey !== storageKey) return;
    try {
      const result = writeLocalProject(getStorage(), storageKey, project);
      if (result.status === "error") {
        setError(result.error);
        setStatus("error");
      } else {
        setError(null);
        setStatus("ready");
      }
    } catch (caught) {
      setError(asError(caught));
      setStatus("error");
    }
  }, [getStorage, hydratedKey, project, storageKey, storageResolverChanged]);

  const save = useCallback((): boolean => {
    try {
      const result = writeLocalProject(getStorage(), storageKey, project);
      if (result.status === "error") {
        setError(result.error);
        setStatus("error");
        return false;
      }
      setHydratedKey(storageKey);
      setError(null);
      setStatus("ready");
      return true;
    } catch (caught) {
      setError(asError(caught));
      setStatus("error");
      return false;
    }
  }, [getStorage, project, storageKey]);

  const reset = useCallback((): boolean => {
    try {
      const result = removeLocalProject(getStorage(), storageKey);
      if (result.status === "error") {
        setError(result.error);
        setStatus("error");
        return false;
      }
      setHydratedKey(storageKey);
      setProject(initialProjectRef.current);
      setError(null);
      setStatus("ready");
      return true;
    } catch (caught) {
      setError(asError(caught));
      setStatus("error");
      return false;
    }
  }, [getStorage, storageKey]);

  return { project, setProject, status, error, save, reset };
}
