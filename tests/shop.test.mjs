import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const directory = mkdtempSync(join(tmpdir(), "outcast-test-"));
const base = "http://127.0.0.1:3198";
let server;
before(async () => {
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-p",
      "3198",
      "-H",
      "127.0.0.1",
    ],
    {
      env: {
        ...process.env,
        ADMIN_PASSWORD: "test-admin-password-only",
        DATABASE_PATH: join(directory, "shop.sqlite"),
      },
      stdio: "pipe",
    },
  );
  let logs = "";
  server.stderr.on("data", (d) => (logs += d));
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(base + "/api/shop");
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error(logs || "Server did not start");
});
after(async () => {
  server?.kill();
  if (server && server.exitCode === null)
    await new Promise((r) => server.once("exit", r));
  rmSync(directory, { recursive: true, force: true });
});
async function post(body, cookie = "", origin = base) {
  const r = await fetch(base + "/api/shop", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      Cookie: cookie,
    },
    body: JSON.stringify(body),
  });
  return {
    status: r.status,
    data: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
test("Permissions, server pricing, WhatsApp checkout, customer isolation and transactional stock", async () => {
  assert.equal(
    (await post({ action: "saveProduct", name: "Unauthorized" })).status,
    403,
  );
  assert.equal(
    (
      await post(
        { action: "adminLogin", password: "test-admin-password-only" },
        "",
        "https://evil.example",
      )
    ).status,
    403,
  );
  const login = await post({
    action: "adminLogin",
    password: "test-admin-password-only",
  });
  assert.equal(login.status, 200);
  const admin = login.cookie;

  async function upload(bytes, type, cookie = admin) {
    const f = new FormData();
    f.set("image", new Blob([bytes], { type }), "photo.png");
    const response = await fetch(base + "/api/images", {
      method: "POST",
      headers: { Origin: base, Cookie: cookie },
      body: f,
    });
    return { status: response.status, data: await response.json() };
  }
  const sharp = (await import("sharp")).default;
  const png = await sharp({
    create: { width: 8, height: 8, channels: 3, background: "#ff0000" },
  })
    .png()
    .toBuffer();
  assert.equal((await upload(png, "image/png", "")).status, 403);
  assert.equal(
    (await upload(Buffer.from("not a photo"), "image/png")).status,
    400,
  );
  assert.equal(
    (await upload(Buffer.from("<svg/>"), "image/svg+xml")).status,
    400,
  );
  assert.equal(
    (await upload(Buffer.alloc(5 * 1024 * 1024 + 1), "image/png")).status,
    400,
  );
  const image = await upload(png, "image/png");
  assert.equal(image.status, 201);
  const served = await fetch(base + image.data.url);
  assert.equal(served.status, 200);
  assert.equal(served.headers.get("content-type"), "image/webp");
  assert.ok((await served.arrayBuffer()).byteLength > 0);
  assert.equal((await fetch(base + "/api/images/not-valid")).status, 404);
  assert.equal((await fetch(base + "/Logo.png")).status, 200);
  const product = {
    action: "saveProduct",
    name: "Test Tee",
    description: "Test",
    price: 450,
    category: "oversize",
    image: image.data.url,
    stock: { M: 5, L: 0 },
    active: true,
  };
  assert.equal((await post(product, admin)).status, 200);
  const catalog = await (await fetch(base + "/api/shop")).json();
  const id = catalog[0].id;
  const registration = await post({
    action: "register",
    name: "Customer A",
    email: "a@example.com",
    password: "password-customer-a",
  });
  assert.equal(registration.status, 200);
  const customer = registration.cookie;
  const body = {
    action: "order",
    name: "A",
    phone: "8123408200",
    delivery: "pickup",
    items: [{ id, size: "M", quantity: 3, price: 1 }],
  };
  const order = await post(body, customer);
  assert.equal(order.status, 200);
  assert.ok(order.data.url.startsWith("https://wa.me/528123408200?text="));
  assert.ok(decodeURIComponent(order.data.url).includes("1350.00"));
  assert.equal((await post(body, customer)).data.id, order.data.id);
  assert.equal(
    (await post({ ...body, items: [{ id, size: "L", quantity: 1 }] }, customer))
      .status,
    409,
  );
  assert.equal(
    (
      await post(
        { action: "status", id: order.data.id, status: "confirmed" },
        customer,
      )
    ).status,
    403,
  );
  const second = await post({
    ...body,
    name: "B",
    items: [{ id, size: "M", quantity: 4 }],
  });
  assert.equal(second.status, 200);
  assert.equal(
    (
      await post(
        { action: "status", id: order.data.id, status: "confirmed" },
        admin,
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await post(
        { action: "status", id: order.data.id, status: "confirmed" },
        admin,
      )
    ).status,
    409,
  );
  assert.equal(
    (
      await post(
        { action: "status", id: second.data.id, status: "confirmed" },
        admin,
      )
    ).status,
    409,
  );
  const stocks = await (await fetch(base + "/api/shop")).json();
  assert.equal(stocks[0].stock.M, 2);
  const customerOrders = await (
    await fetch(base + "/api/shop?kind=orders", {
      headers: { Cookie: customer },
    })
  ).json();
  assert.equal(customerOrders.length, 1);
  assert.equal(customerOrders[0].total, 1350);
  const other = await post({
    action: "register",
    name: "Customer B",
    email: "b@example.com",
    password: "password-customer-b",
  });
  const otherOrders = await (
    await fetch(base + "/api/shop?kind=orders", {
      headers: { Cookie: other.cookie },
    })
  ).json();
  assert.equal(otherOrders.length, 0);
  assert.equal(
    (
      await post(
        { action: "status", id: order.data.id, status: "cancelled" },
        admin,
      )
    ).status,
    200,
  );
  assert.equal((await (await fetch(base + "/api/shop")).json())[0].stock.M, 5);
  for (const route of [
    "/",
    "/productos",
    "/oversize",
    "/nosotros",
    "/cuenta",
    "/admin",
    "/carrito",
    "/login",
    "/login?next=/carrito",
    "/login?role=admin",
    "/recuperar",
    "/politicas/envios",
    "/politicas/cambios",
    "/privacidad",
  ])
    assert.equal((await fetch(base + route)).status, 200);
  assert.equal((await fetch(base + "/productos/" + id)).status, 200);
  assert.equal((await fetch(base + "/productos/missing")).status, 404);
  assert.equal(
    (await post({ ...product, id, active: false }, admin)).status,
    200,
  );
  assert.equal((await fetch(base + "/productos/" + id)).status, 404);
  assert.equal(
    (await post({ ...body, name: "Hidden product" }, customer)).status,
    409,
  );
  assert.equal(
    (await post({ action: "logout" }, admin, "not-a-url")).status,
    403,
  );
});

test("Security headers on pages", async () => {
  const r = await fetch(base + "/");
  const csp = r.headers.get("content-security-policy") || "";
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(csp.includes("object-src 'none'"));
  assert.equal(r.headers.get("x-frame-options"), "DENY");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.equal(r.headers.get("x-powered-by"), null);
  assert.equal(
    (await fetch(base + "/admin")).headers.get("x-robots-tag"),
    "noindex",
  );
});

test("Password change and admin-issued recovery code", async () => {
  const email = "reset@example.com";
  const first = await post({
    action: "register",
    name: "Reset User",
    email,
    password: "original-password-1",
  });
  assert.equal(first.status, 200);
  const second = await post({
    action: "login",
    email,
    password: "original-password-1",
  });
  // Cambio con contraseña actual incorrecta.
  assert.equal(
    (
      await post(
        {
          action: "changePassword",
          current: "wrong-password!",
          password: "new-password-22",
        },
        first.cookie,
      )
    ).status,
    401,
  );
  assert.equal(
    (
      await post(
        {
          action: "changePassword",
          current: "original-password-1",
          password: "new-password-22",
        },
        first.cookie,
      )
    ).status,
    200,
  );
  // Otras sesiones se cierran; la actual sigue activa.
  const meOther = await (
    await fetch(base + "/api/shop?kind=me", {
      headers: { Cookie: second.cookie },
    })
  ).json();
  assert.equal(meOther.role, "guest");
  const meSame = await (
    await fetch(base + "/api/shop?kind=me", {
      headers: { Cookie: first.cookie },
    })
  ).json();
  assert.equal(meSame.role, "customer");

  // Solo el admin genera códigos.
  assert.equal(
    (await post({ action: "createReset", email }, first.cookie)).status,
    403,
  );
  const admin = (
    await post({ action: "adminLogin", password: "test-admin-password-only" })
  ).cookie;
  assert.equal(
    (await post({ action: "createReset", email: "nobody@example.com" }, admin))
      .status,
    404,
  );
  const reset = await post({ action: "createReset", email }, admin);
  assert.equal(reset.status, 200);
  assert.match(reset.data.code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(
    (
      await post({
        action: "resetPassword",
        email,
        code: "AAAA-AAAA",
        password: "recovered-password-3",
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await post({
        action: "resetPassword",
        email,
        code: reset.data.code.toLowerCase().replace("-", " "),
        password: "recovered-password-3",
      })
    ).status,
    200,
  );
  // El código es de un solo uso y cierra sesiones previas.
  assert.equal(
    (
      await post({
        action: "resetPassword",
        email,
        code: reset.data.code,
        password: "another-password-4",
      })
    ).status,
    400,
  );
  const after = await (
    await fetch(base + "/api/shop?kind=me", {
      headers: { Cookie: first.cookie },
    })
  ).json();
  assert.equal(after.role, "guest");
  assert.equal(
    (await post({ action: "login", email, password: "new-password-22" }))
      .status,
    401,
  );
  assert.equal(
    (await post({ action: "login", email, password: "recovered-password-3" }))
      .status,
    200,
  );
});

test("Sizeless items (figures, accessories) can be sold", async () => {
  const admin = (
    await post({ action: "adminLogin", password: "test-admin-password-only" })
  ).cookie;
  const figure = {
    action: "saveProduct",
    name: "Figura de prueba",
    description: "Figura coleccionable",
    price: 650,
    category: "figuras",
    image: "",
    stock: { Única: 2 },
    active: true,
  };
  // Una figura no acepta tallas y la ropa no acepta "Única".
  assert.equal((await post({ ...figure, stock: { M: 2 } }, admin)).status, 400);
  assert.equal(
    (await post({ ...figure, category: "oversize" }, admin)).status,
    400,
  );
  assert.equal(
    (await post({ ...figure, category: "inventada" }, admin)).status,
    400,
  );
  assert.equal((await post(figure, admin)).status, 200);
  const item = (await (await fetch(base + "/api/shop")).json()).find(
    (p) => p.name === "Figura de prueba",
  );
  assert.equal(item.category, "figuras");
  const order = await post({
    action: "order",
    name: "Niño",
    phone: "8123408200",
    delivery: "pickup",
    items: [{ id: item.id, size: "Única", quantity: 2 }],
  });
  assert.equal(order.status, 200);
  const text = decodeURIComponent(order.data.url);
  assert.ok(text.includes("2 × Figura de prueba / $650.00"));
  assert.ok(!text.includes("talla Única"));
  assert.equal(
    (
      await post({
        action: "order",
        name: "Otro",
        phone: "8123408201",
        delivery: "pickup",
        items: [{ id: item.id, size: "Única", quantity: 3 }],
      })
    ).status,
    409,
  );
  for (const route of [
    "/figuras",
    "/productos?q=figura",
    "/productos?tipo=figuras",
  ])
    assert.equal((await fetch(base + route)).status, 200);
});

test("Kids sizes, women's section and collection field", async () => {
  const admin = (
    await post({ action: "adminLogin", password: "test-admin-password-only" })
  ).cookie;
  const kids = {
    action: "saveProduct",
    name: "Playera niño prueba",
    description: "",
    price: 250,
    category: "ninos",
    line: "  Club   Misterio ",
    image: "",
    stock: { 6: 2, 8: 0 },
    active: true,
  };
  assert.equal((await post({ ...kids, stock: { M: 2 } }, admin)).status, 400);
  assert.equal((await post(kids, admin)).status, 200);
  assert.equal(
    (
      await post(
        { ...kids, name: "Blusa prueba", category: "mujer", stock: { 6: 1 } },
        admin,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await post(
        {
          ...kids,
          name: "Collar prueba",
          category: "joyeria",
          line: "Marca original",
          stock: { Única: 4 },
        },
        admin,
      )
    ).status,
    200,
  );
  const list = await (await fetch(base + "/api/shop")).json();
  const shirt = list.find((p) => p.name === "Playera niño prueba");
  assert.equal(shirt.line, "Club Misterio");
  assert.deepEqual(shirt.stock, { 6: 2, 8: 0 });
  assert.equal(
    list.find((p) => p.name === "Collar prueba").line,
    "Marca original",
  );
  const order = await post({
    action: "order",
    name: "Mamá",
    phone: "8123408200",
    delivery: "pickup",
    items: [{ id: shirt.id, size: "6", quantity: 1 }],
  });
  assert.equal(order.status, 200);
  assert.ok(decodeURIComponent(order.data.url).includes("/ talla 6 /"));
  for (const route of ["/mujer", "/ninos", "/coleccionables", "/joyeria"])
    assert.equal((await fetch(base + route)).status, 200);
});
