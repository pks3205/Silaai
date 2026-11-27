import { recordSchemas } from "./validation.js";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { z } from "zod";
import { circleSkirt } from "../src/engine.js";
mkdirSync("data", { recursive: true });
const db = new DatabaseSync(process.env.DB_PATH || "data/silaiguru.db");
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,kind TEXT NOT NULL,data TEXT NOT NULL,updated TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS owner_kind ON records(user_id,kind);`);
const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 60000, limit: 120 }));
const id = () => randomBytes(20).toString("hex");
const credentials = z.object({
  email: z.string().email().max(200),
  password: z.string().min(10).max(128),
  name: z.string().trim().min(1).max(100).optional(),
});
function session(res, user) {
  const token = id();
  db.prepare("INSERT INTO sessions VALUES (?,?,?)").run(
    token,
    user.id,
    Date.now() + 7 * 86400000,
  );
  res.cookie("session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 86400000,
  });
  res.json({ id: user.id, name: user.name, email: user.email });
}
app.post("/api/auth/register", (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({
        error: "Provide a valid email and a password of 10–128 characters.",
      });
  const { email, password, name } = parsed.data;
  const salt = id();
  const user = {
    id: id(),
    email: email.toLowerCase(),
    name: name || email.split("@")[0],
  };
  try {
    db.prepare("INSERT INTO users(id,email,name,password) VALUES(?,?,?,?)").run(
      user.id,
      user.email,
      user.name,
      salt + ":" + scryptSync(password, salt, 64).toString("hex"),
    );
    session(res, user);
  } catch {
    res.status(409).json({ error: "This email is already registered." });
  }
});
app.post(
  "/api/auth/login",
  rateLimit({ windowMs: 60000, limit: 10 }),
  (req, res) => {
    const { email, password } = req.body;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      password.length > 128
    )
      return res.status(400).json({ error: "Invalid credentials" });
    const user = db
      .prepare("SELECT * FROM users WHERE email=?")
      .get(email.toLowerCase());
    if (!user)
      return res.status(401).json({ error: "Email or password is incorrect" });
    const [salt, hash] = user.password.split(":");
    if (
      !timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"))
    )
      return res.status(401).json({ error: "Email or password is incorrect" });
    session(res, user);
  },
);
app.use("/api", (req, res, next) => {
  const token = (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith("session="))
    ?.slice(8);
  const user = db
    .prepare(
      "SELECT users.id,users.name,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?",
    )
    .get(token || "", Date.now());
  if (!user)
    return res
      .status(401)
      .json({ error: "Please sign in to save and access private records." });
  req.user = user;
  req.token = token;
  next();
});
app.get("/api/me", (req, res) => res.json(req.user));
app.post("/api/auth/logout", (req, res) => {
  db.prepare("DELETE FROM sessions WHERE token=?").run(req.token);
  res.clearCookie("session");
  res.json({ ok: true });
});
const kinds = [
  "profiles",
  "projects",
  "customers",
  "orders",
  "patterns",
  "preferences",
  "lessons",
];
app.get("/api/records/:kind", (req, res) => {
  if (!kinds.includes(req.params.kind))
    return res.status(404).json({ error: "Record not found" });
  res.json(
    db
      .prepare(
        "SELECT id,data,updated FROM records WHERE user_id=? AND kind=? ORDER BY updated DESC",
      )
      .all(req.user.id, req.params.kind)
      .map((r) => ({ ...JSON.parse(r.data), id: r.id, updated: r.updated })),
  );
});
app.post("/api/records/:kind", (req, res) => {
  if (!kinds.includes(req.params.kind))
    return res.status(404).json({ error: "Record not found" });
  const parsed = recordSchemas[req.params.kind].safeParse(req.body);
  if (!parsed.success)
    return res
      .status(400)
      .json({
        error:
          "Invalid record: " +
          parsed.error.issues.map((i) => i.message).join("; "),
      });
  const data = parsed.data;
  if (
    req.params.kind === "orders" &&
    !db
      .prepare(
        "SELECT id FROM records WHERE id=? AND user_id=? AND kind='customers'",
      )
      .get(data.customer, req.user.id)
  )
    return res
      .status(400)
      .json({ error: "Select one of your saved customers" });
  if (
    req.params.kind === "profiles" &&
    (!data.confirmed ||
      !data.name ||
      !data.values ||
      Object.values(data.values).some(
        (v) => typeof v !== "number" || v <= 0 || v > 500,
      ))
  )
    return res
      .status(400)
      .json({
        error: "Confirm a named profile with valid positive measurements.",
      });
  if (req.params.kind === "patterns") {
    try {
      data.calculation = circleSkirt(data.inputs);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
  }
  const recordId = typeof data.id === "string" ? data.id : id();
  const existing = db
    .prepare("SELECT user_id,kind FROM records WHERE id=?")
    .get(recordId);
  if (
    existing &&
    (existing.user_id !== req.user.id || existing.kind !== req.params.kind)
  )
    return res.status(404).json({ error: "Record not found" });
  db.prepare(
    "INSERT INTO records(id,user_id,kind,data) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=CURRENT_TIMESTAMP",
  ).run(recordId, req.user.id, req.params.kind, JSON.stringify(data));
  res.json({ ...data, id: recordId });
});
app.delete("/api/records/:kind/:id", (req, res) => {
  db.prepare("DELETE FROM records WHERE id=? AND user_id=? AND kind=?").run(
    req.params.id,
    req.user.id,
    req.params.kind,
  );
  res.json({ ok: true });
});
app.get("/api/export", (req, res) =>
  res.json({
    user: req.user,
    records: db
      .prepare("SELECT kind,data,updated FROM records WHERE user_id=?")
      .all(req.user.id)
      .map((r) => ({ ...r, data: JSON.parse(r.data) })),
  }),
);
app.delete("/api/account", (req, res) => {
  db.prepare("DELETE FROM users WHERE id=?").run(req.user.id);
  res.clearCookie("session");
  res.json({ ok: true });
});
app.post("/api/ai", async (req, res) => {
  if (!process.env.AI_API_KEY)
    return res
      .status(503)
      .json({
        error:
          "AI provider is not configured. Use the offline measurement editor, calculators and circle-skirt drafting tools. Image OCR and design analysis require a configured vision provider.",
      });
  const p = z
    .object({ message: z.string().min(1).max(6000) })
    .safeParse(req.body);
  if (!p.success)
    return res
      .status(400)
      .json({ error: "Enter a message up to 6,000 characters" });
  try {
    const response = await fetch(
      (process.env.AI_BASE_URL || "https://api.openai.com/v1") +
        "/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are SilaiGuru, a sewing educator. Never invent body measurements or verified pattern geometry. Ask for missing inputs. Only the separate deterministic circle skirt engine produces patterns. Label estimates. Give safe advice: disconnect machines before maintenance, never advise internal electrical repair. Answer in the user language.",
            },
            { role: "user", content: p.data.message },
          ],
        }),
        signal: AbortSignal.timeout(30000),
      },
    );
    if (!response.ok) throw Error("Provider unavailable");
    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string") throw Error("Invalid AI output");
    res.json({ answer });
  } catch {
    res
      .status(502)
      .json({
        error:
          "AI service could not answer. Please retry; your saved work is unaffected.",
      });
  }
});
app.use("/api", (req, res) =>
  res.status(404).json({ error: "API route not found" }),
);
app.use(express.static("dist"));
app.get("*", (req, res) => res.sendFile(process.cwd() + "/dist/index.html"));
app.use((err, req, res, next) => {
  console.error(err.message);
  res
    .status(err.status === 413 ? 413 : 500)
    .json({
      error:
        err.status === 413
          ? "Request exceeds the 1 MB limit."
          : "The request could not be completed.",
    });
});
app.listen(Number(process.env.PORT) || 3001, "0.0.0.0", () =>
  console.log("SilaiGuru API listening on port " + (process.env.PORT || 3001)),
);
