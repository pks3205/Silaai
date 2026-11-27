import { Preferences } from "@capacitor/preferences";
import { circleSkirt } from "./engine.js";
const KEY = "silaiguru.device.records.v1";
const kinds = [
  "profiles",
  "projects",
  "customers",
  "orders",
  "patterns",
  "preferences",
  "lessons",
];
const device = {
  id: "device-workspace",
  name: "Device studio",
  email: "Offline workspace · stored on this phone only",
};
let pending: Promise<unknown> = Promise.resolve();
/** Device sandbox storage, NOT a cloud account or encrypted customer vault. */
export function deviceApi(path: string, options: any = {}) {
  const task = pending.then(async () => {
    if (path === "/me") return device;
    if (path === "/ai")
      throw Error(
        "AI needs a hosted backend and provider credentials. This APK is in device-only offline mode.",
      );
    const method = options.method || "GET";
    const raw = await Preferences.get({ key: KEY });
    const records: Record<string, any[]> = raw.value
      ? JSON.parse(raw.value)
      : {};
    if (path === "/export")
      return { workspace: "Device only — not a cloud account", records };
    if (path === "/account" && method === "DELETE") {
      await Preferences.remove({ key: KEY });
      return { ok: true };
    }
    const match = path.match(/^\/records\/([a-z]+)(?:\/([^/]+))?$/);
    if (!match || !kinds.includes(match[1]))
      throw Error("Cloud authentication is not available in this offline APK.");
    const [, kind, id] = match;
    const entries = records[kind] || [];
    if (method === "GET") return entries;
    if (method === "DELETE") {
      records[kind] = entries.filter((item) => item.id !== id);
    } else if (method === "POST") {
      const data = JSON.parse(options.body || "{}");
      if (
        kind === "profiles" &&
        (!data.confirmed ||
          !data.name ||
          !data.values ||
          Object.values(data.values).some(
            (v) => typeof v !== "number" || v <= 0 || v > 500,
          ))
      )
        throw Error(
          "Review and confirm positive centimetre measurements first.",
        );
      if (
        kind === "orders" &&
        (!Number.isFinite(data.price) ||
          !Number.isFinite(data.advance) ||
          data.advance < 0 ||
          data.price < data.advance)
      )
        throw Error("Check order price and advance.");
      if (kind === "patterns") data.calculation = circleSkirt(data.inputs);
      const saved = {
        ...data,
        id: data.id || crypto.randomUUID(),
        updated: new Date().toISOString(),
      };
      records[kind] = [
        saved,
        ...entries.filter((item) => item.id !== saved.id),
      ];
      await Preferences.set({ key: KEY, value: JSON.stringify(records) });
      return saved;
    } else throw Error("Unsupported device action");
    await Preferences.set({ key: KEY, value: JSON.stringify(records) });
    return { ok: true };
  });
  pending = task.catch(() => {});
  return task;
}
