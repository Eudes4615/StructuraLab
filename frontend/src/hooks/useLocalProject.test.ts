import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLocalProject } from "./useLocalProject";
import { readLocalProject, writeLocalProject, type StorageLike } from "./localProjectStorage";

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
}

interface Project { name: string; revision: number }
function isProject(value: unknown): value is Project {
  return typeof value === "object" && value !== null &&
    typeof (value as { name?: unknown }).name === "string" &&
    typeof (value as { revision?: unknown }).revision === "number";
}

describe("useLocalProject (converti depuis le test autonome de la PR #15)", () => {
  it("restaure le projet sauvegardé sans l’écraser, persiste les mises à jour et gère le changement de stockage", () => {
    const storage = new MemoryStorage();
    const key = "project-hook-test";
    const initial: Project = { name: "Projet initial", revision: 0 };
    const stored: Project = { name: "Projet restauré", revision: 2 };
    writeLocalProject(storage, key, stored);

    const { result, rerender } = renderHook(
      ({ store }: { store: StorageLike }) => useLocalProject<Project>(initial, key, store, isProject),
      { initialProps: { store: storage } as { store: StorageLike } },
    );
    expect(result.current.status).toBe("ready");
    expect(result.current.project).toEqual(stored);
    const afterRestore = readLocalProject(storage, key, isProject);
    expect(afterRestore.status).toBe("ok");
    if (afterRestore.status === "ok") expect(afterRestore.project.revision).toBe(2);

    act(() => result.current.setProject({ name: "Projet modifié", revision: 3 }));
    const saved = readLocalProject(storage, key, isProject);
    expect(saved.status).toBe("ok");
    if (saved.status === "ok") expect(saved.project.revision).toBe(3);

    const nextStorage = new MemoryStorage();
    const nextStored: Project = { name: "Projet du second stockage", revision: 7 };
    writeLocalProject(nextStorage, key, nextStored);
    rerender({ store: nextStorage });
    expect(result.current.status).toBe("ready");
    expect(result.current.project).toEqual(nextStored);
    const restoredFromNext = readLocalProject(nextStorage, key, isProject);
    expect(restoredFromNext.status).toBe("ok");
    if (restoredFromNext.status === "ok") expect(restoredFromNext.project.revision).toBe(7);

    rerender({ store: storage });
    expect(result.current.project.revision).toBe(3);
  });

  it("expose l’erreur de désérialisation sans écraser les données, puis reset restaure l’initial", () => {
    const storage = new MemoryStorage();
    const key = "project-hook-error";
    const initial: Project = { name: "Projet initial", revision: 0 };
    storage.values.set(key, "invalid json");

    const { result } = renderHook(() => useLocalProject<Project>(initial, key, storage, isProject));
    expect(result.current.status).toBe("error");
    expect(storage.values.get(key)).toBe("invalid json");

    act(() => result.current.reset());
    expect(result.current.status).toBe("ready");
    expect(result.current.project).toEqual(initial);
    const reset = readLocalProject(storage, key, isProject);
    expect(reset.status).toBe("ok");
    if (reset.status === "ok") expect(reset.project.revision).toBe(0);
  });
});
