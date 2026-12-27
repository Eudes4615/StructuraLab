import { readLocalProject, removeLocalProject, writeLocalProject, type StorageLike } from "./localProjectStorage";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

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

function main(): void {
  const storage = new MemoryStorage();
  const project = { beamLength: 6, name: "Poutre d’essai" };

  assert(readLocalProject(storage, "project").status === "missing", "missing project should be detected");
  assert(writeLocalProject(storage, "project", project).status === "ok", "project should serialize and save");
  const restored = readLocalProject(storage, "project", isProject);
  assert(restored.status === "ok" && restored.project.name === project.name && restored.project.beamLength === 6, "versioned project should round-trip");

  storage.values.set("bad-json", "{");
  assert(readLocalProject(storage, "bad-json").status === "error", "invalid JSON should be reported");
  storage.values.set("bad-version", JSON.stringify({ version: 99, project }));
  assert(readLocalProject(storage, "bad-version").status === "error", "unknown storage version should be reported");
  storage.values.set("bad-contract", JSON.stringify({ version: 1, project: { beamLength: "six" } }));
  assert(readLocalProject(storage, "bad-contract", isProject).status === "error", "validator should reject contract-incompatible project data");

  storage.failRead = true;
  assert(readLocalProject(storage, "project").status === "error", "storage read exceptions should be reported");
  storage.failRead = false;
  storage.failWrite = true;
  assert(writeLocalProject(storage, "project", project).status === "error", "quota/write errors should be reported");
  storage.failWrite = false;

  const cyclic: { self?: unknown } = {};
  cyclic.self = cyclic;
  const prior = storage.getItem("project");
  assert(writeLocalProject(storage, "project", cyclic).status === "error", "circular data should produce a serialization error");
  assert(storage.getItem("project") === prior, "failed serialization must not overwrite the previous save");
  assert(writeLocalProject(storage, "undefined", undefined).status === "error", "undefined cannot be persisted as a project");
  assert(writeLocalProject(storage, "non-finite", { load: Number.NaN }).status === "error", "non-finite numbers must be rejected instead of silently becoming null");

  assert(removeLocalProject(storage, "project").status === "ok", "project should be removable");
  assert(storage.getItem("project") === null, "removed project should be absent");
  storage.failRemove = true;
  assert(removeLocalProject(storage, "project").status === "error", "remove exceptions should be reported");

  console.log("useLocalProject storage tests: passed");
}

main();
