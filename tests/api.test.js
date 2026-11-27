import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
const dir = mkdtempSync(tmpdir() + "/silaiguru-test-");
let server;
const base = "http://127.0.0.1:3097/api";
before(async () => {
  server = spawn(
    process.execPath,
    ["--experimental-sqlite", "server/index.js"],
    {
      env: {
        ...process.env,
        PORT: "3097",
        DB_PATH: dir + "/test.db",
        AI_API_KEY: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => {
      if (d.toString().includes("listening")) resolve();
    });
    server.on("error", reject);
    server.on("exit", () => reject(Error("API exited early")));
    setTimeout(() => reject(Error("API startup timed out")), 10000).unref();
  });
});
after(() => {
  server?.kill();
  rmSync(dir, { recursive: true, force: true });
});
const call = async (path, method = "GET", body, cookie) => {
  const r = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    status: r.status,
    data: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
};
test("authenticated private workflow and ownership isolation", async () => {
  assert.equal((await call("/records/profiles")).status, 401);
  const a = await call("/auth/register", "POST", {
    email: "one@example.com",
    password: "test-password-123",
    name: "One",
  });
  assert.equal(a.status, 200);
  assert.ok(a.cookie);
  const b = await call("/auth/register", "POST", {
    email: "two@example.com",
    password: "test-password-456",
    name: "Two",
  });
  assert.equal(
    (
      await call("/auth/login", "POST", {
        email: "one@example.com",
        password: "wrong",
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await call("/auth/login", "POST", {
        email: "one@example.com",
        password: "test-password-123",
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await call(
        "/records/profiles",
        "POST",
        { name: "Review first", values: { waist: 76 }, confirmed: false },
        a.cookie,
      )
    ).status,
    400,
  );
  const p = await call(
    "/records/profiles",
    "POST",
    {
      name: "Private profile",
      values: { waist: 76, length: 60 },
      confirmed: true,
    },
    a.cookie,
  );
  assert.equal(p.status, 200);
  assert.equal(
    (await call("/records/profiles", "GET", null, b.cookie)).data.length,
    0,
  );
  assert.equal(
    (
      await call(
        "/records/profiles",
        "POST",
        { ...p.data, name: "Stolen" },
        b.cookie,
      )
    ).status,
    404,
  );
  await call("/records/profiles/" + p.data.id, "DELETE", null, b.cookie);
  assert.equal(
    (await call("/records/profiles", "GET", null, a.cookie)).data.length,
    1,
  );
  const project = await call(
    "/records/projects",
    "POST",
    { name: "My skirt", completed: [0, 1] },
    a.cookie,
  );
  assert.equal(project.status, 200);
  const pattern = await call(
    "/records/patterns",
    "POST",
    { name: "Draft", inputs: { waist: 76, length: 60 } },
    a.cookie,
  );
  assert.equal(pattern.data.calculation.version, "circle-skirt-1.0");
  assert.equal(
    (
      await call(
        "/records/patterns",
        "POST",
        { inputs: { waist: -1, length: 60 } },
        a.cookie,
      )
    ).status,
    400,
  );
  assert.equal(
    (await call("/ai", "POST", { message: "Help" }, a.cookie)).status,
    503,
  );
  assert.equal(
    (await call("/export", "GET", null, a.cookie)).data.records.length,
    3,
  );
  const customer = await call(
    "/records/customers",
    "POST",
    { name: "Owned customer", phone: "9876543210" },
    a.cookie,
  );
  assert.equal(customer.status, 200);
  const orderData = {
    name: "Skirt order",
    customer: customer.data.id,
    delivery: "2026-12-20",
    price: 1200,
    advance: 400,
    status: "New",
  };
  assert.equal(
    (
      await call(
        "/records/orders",
        "POST",
        { ...orderData, advance: 1300 },
        a.cookie,
      )
    ).status,
    400,
  );
  assert.equal(
    (await call("/records/orders", "POST", orderData, b.cookie)).status,
    400,
  );
  const order = await call("/records/orders", "POST", orderData, a.cookie);
  assert.equal(order.status, 200);
  assert.equal(
    (
      await call(
        "/records/orders",
        "POST",
        { ...order.data, status: "Ready" },
        a.cookie,
      )
    ).data.status,
    "Ready",
  );
  assert.equal(
    (await call("/records/projects", "GET", null, a.cookie)).data[0].completed
      .length,
    2,
  );
  await call("/account", "DELETE", null, a.cookie);
  assert.equal((await call("/me", "GET", null, a.cookie)).status, 401);
});
