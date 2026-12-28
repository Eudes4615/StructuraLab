import { createElement } from "react";
import TestRenderer, { act } from "react-test-renderer";
import { useLocalProject, type UseLocalProjectResult } from "./useLocalProject";
import { readLocalProject, writeLocalProject, type StorageLike } from "./localProjectStorage";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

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

async function main(): Promise<void> {
  const storage = new MemoryStorage();
  const key = "project-hook-test";
  const initial: Project = { name: "Projet initial", revision: 0 };
  const stored: Project = { name: "Projet restauré", revision: 2 };
  writeLocalProject(storage, key, stored);
  let currentStorage: StorageLike = storage;
  let current!: UseLocalProjectResult<Project>;
  function Probe() {
    current = useLocalProject(initial, key, currentStorage, isProject);
    return null;
  }
  const latest = () => current;

  let renderer: TestRenderer.ReactTestRenderer;
  await act(async () => { renderer = TestRenderer.create(createElement(Probe)); });
  assert(current.status === "ready" && current.project.name === stored.name, "hook should restore saved data after mounting");
  const afterRestore = readLocalProject(storage, key, isProject);
  assert(afterRestore.status === "ok" && afterRestore.project.revision === stored.revision, "first autosave must not overwrite the restored project with the initial value");

  const updated: Project = { name: "Projet modifié", revision: 3 };
  await act(async () => { current.setProject(updated); });
  const saved = readLocalProject(storage, key, isProject);
  assert(saved.status === "ok" && saved.project.revision === 3, "hook should persist project updates");

  const nextStorage = new MemoryStorage();
  const nextStored: Project = { name: "Projet du second stockage", revision: 7 };
  writeLocalProject(nextStorage, key, nextStored);
  currentStorage = nextStorage;
  await act(async () => { renderer!.update(createElement(Probe)); });
  const restoredFromNextStorage = readLocalProject(nextStorage, key, isProject);
  assert(current.status === "ready" && current.project.revision === nextStored.revision, "changing storage should restore the selected storage's project");
  assert(restoredFromNextStorage.status === "ok" && restoredFromNextStorage.project.revision === nextStored.revision, "changing storage must not overwrite its saved project with the old project");

  currentStorage = storage;
  await act(async () => { renderer!.update(createElement(Probe)); });
  assert(current.status === "ready" && current.project.revision === 3, "switching back should restore the first storage's project");

  storage.values.set(key, "invalid json");
  await act(async () => { renderer!.unmount(); });
  await act(async () => { renderer = TestRenderer.create(createElement(Probe)); });
  assert(latest().status === "error", "hook should expose a deserialization error");
  assert(storage.values.get(key) === "invalid json", "hook must not silently overwrite unreadable data");

  await act(async () => { current.reset(); });
  const reset = readLocalProject(storage, key, isProject);
  assert(latest().status === "ready" && latest().project.revision === 0, "reset should restore the initial project");
  assert(reset.status === "ok" && reset.project.revision === 0, "reset project should be persisted after clearing the bad save");

  await act(async () => { renderer!.unmount(); });
  console.log("useLocalProject hook tests: passed");
}

void main();
