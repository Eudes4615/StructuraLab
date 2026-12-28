import { describe, expect, it } from "vitest";
import { readLocalProject, removeLocalProject, writeLocalProject, type StorageLike } from "./localProjectStorage";

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>();
  failRead = false;
  failWrite = false;
  failRemove = false;
  getItem(key: string): string | null {
    if (this.failRead) throw new Error("read denied");
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrite) throw new Error("quota exceeded");
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    if (this.failRemove) throw new Error("remove denied");
    this.values.delete(key);
  }
}

function isProject(value: unknown): value is { beamLength: number; name: string } {
  return typeof value === "object" && value !== null &&
    typeof (value as { beamLength?: unknown }).beamLength === "number" &&
    typeof (value as { name?: unknown }).name === "string";
}

describe("localProjectStorage (converti depuis le test autonome de la PR #15)", () => {
  it("sérialise, relit et supprime un projet versionné", () => {
    const storage = new MemoryStorage();
    const project = { beamLength: 6, name: "Poutre d’essai" };

    expect(readLocalProject(storage, "project").status).toBe("missing");
    expect(writeLocalProject(storage, "project", project).status).toBe("ok");
    const restored = readLocalProject(storage, "project", isProject);
    expect(restored.status).toBe("ok");
    if (restored.status === "ok") {
      expect(restored.project).toEqual(project);
    }

    expect(removeLocalProject(storage, "project").status).toBe("ok");
    expect(storage.getItem("project")).toBeNull();
  });

  it("signale JSON invalide, version inconnue et contrat incompatible", () => {
    const storage = new MemoryStorage();
    const project = { beamLength: 6, name: "Poutre d’essai" };
    storage.values.set("bad-json", "{");
    expect(readLocalProject(storage, "bad-json").status).toBe("error");
    storage.values.set("bad-version", JSON.stringify({ version: 99, project }));
    expect(readLocalProject(storage, "bad-version").status).toBe("error");
    storage.values.set("bad-contract", JSON.stringify({ version: 1, project: { beamLength: "six" } }));
    expect(readLocalProject(storage, "bad-contract", isProject).status).toBe("error");
  });

  it("signale les exceptions de stockage et refuse les données non persistables", () => {
    const storage = new MemoryStorage();
    const project = { beamLength: 6, name: "Poutre d’essai" };
    expect(writeLocalProject(storage, "project", project).status).toBe("ok");

    storage.failRead = true;
    expect(readLocalProject(storage, "project").status).toBe("error");
    storage.failRead = false;
    storage.failWrite = true;
    expect(writeLocalProject(storage, "project", project).status).toBe("error");
    storage.failWrite = false;

    const cyclic: { self?: unknown } = {};
    cyclic.self = cyclic;
    const prior = storage.getItem("project");
    expect(writeLocalProject(storage, "project", cyclic).status).toBe("error");
    expect(storage.getItem("project")).toBe(prior);
    expect(writeLocalProject(storage, "undefined", undefined).status).toBe("error");
    expect(writeLocalProject(storage, "non-finite", { load: Number.NaN }).status).toBe("error");

    storage.failRemove = true;
    expect(removeLocalProject(storage, "project").status).toBe("error");
  });
});
