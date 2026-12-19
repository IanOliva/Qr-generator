import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.SECRET_KEY = "test-secret-key-with-at-least-32-characters";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CORS_ORIGINS = "http://localhost:5173";
process.env.DATABASE = "qr_test";
process.env.DB_USER = "test";
process.env.DB_PASSWORD = "test";
process.env.DB_HOST = "localhost";
process.env.DB_DIALECT = "mysql";
delete process.env.COOKIE_SAME_SITE;
delete process.env.COOKIE_SECURE;

const { default: request } = await import("supertest");
const { default: jwt } = await import("jsonwebtoken");
const { default: bcrypt } = await import("bcrypt");
const { createApp } = await import("../app.js");
const { default: User } = await import("../models/User.js");
const { default: DynamicQRCode } = await import("../models/DynamicQRCode.js");
const { COOKIE_NAME } = await import("../config/env.js");

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const QR_ID = "33333333-3333-4333-8333-333333333333";
const ALLOWED_ORIGIN = "http://localhost:5173";

const testApp = createApp({
  allowedOrigins: [ALLOWED_ORIGIN],
  rateLimits: { globalMax: 10000, authMax: 10000, qrMax: 10000 },
});

const originals = [];

const stub = (target, method, implementation) => {
  originals.push({ target, method, original: target[method] });
  target[method] = implementation;
};

const signToken = (id = USER_ID, options = {}) =>
  jwt.sign({ id }, process.env.SECRET_KEY, {
    algorithm: "HS256",
    expiresIn: "1h",
    ...options,
  });

const cookieFor = (id = USER_ID) => `${COOKIE_NAME}=${signToken(id)}`;

afterEach(() => {
  while (originals.length > 0) {
    const { target, method, original } = originals.pop();
    target[method] = original;
  }
});

describe("Registro de usuarios", () => {
  it("rechaza datos inválidos sin tocar la base de datos", async () => {
    const invalidPayloads = [
      {},
      { username: "a", email: "ana@example.com", password: "StrongPass1" },
      { username: "Ana", email: "correo-invalido", password: "StrongPass1" },
      { username: "Ana", email: "ana@example.com", password: "corta1" },
      { username: "Ana", email: "ana@example.com", password: "sololetras" },
      { username: "Ana", email: "ana@example.com", password: "12345678" },
      { username: "x".repeat(51), email: "ana@example.com", password: "StrongPass1" },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(testApp).post("/users/register").send(payload);
      assert.equal(res.status, 400, JSON.stringify(payload));
      assert.equal(res.body.success, false);
    }
  });

  it("normaliza el email y guarda la contraseña con hash", async () => {
    let created;
    stub(User, "findOne", async () => null);
    stub(User, "create", async (data) => {
      created = data;
      return data;
    });

    const res = await request(testApp).post("/users/register").send({
      username: "  Ana  ",
      email: "ANA@Example.COM ",
      password: "StrongPass1",
    });

    assert.equal(res.status, 201);
    assert.equal(created.username, "Ana");
    assert.equal(created.email, "ana@example.com");
    assert.notEqual(created.password, "StrongPass1");
    assert.match(created.password, /^\$2[aby]\$/);
    assert.equal(await bcrypt.compare("StrongPass1", created.password), true);
  });

  it("responde 409 cuando el email ya existe", async () => {
    stub(User, "findOne", async () => ({ id: USER_ID }));

    const res = await request(testApp).post("/users/register").send({
      username: "Ana",
      email: "ana@example.com",
      password: "StrongPass1",
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });
});

describe("Autenticación", () => {
  it("inicia sesión con cookie HttpOnly y sin token en el cuerpo", async () => {
    const hash = await bcrypt.hash("StrongPass1", 4);
    let lookedUpEmail;

    stub(User, "findOne", async ({ where }) => {
      lookedUpEmail = where.email;
      return { id: USER_ID, email: "ana@example.com", username: "Ana", password: hash };
    });

    const res = await request(testApp)
      .post("/users/login")
      .send({ email: " ANA@Example.com ", password: "StrongPass1" });

    assert.equal(res.status, 200);
    assert.equal(lookedUpEmail, "ana@example.com");
    assert.equal(res.body.token, undefined);
    assert.equal(res.body.user.password, undefined);
    assert.deepEqual(res.body.user, {
      id: USER_ID,
      email: "ana@example.com",
      username: "Ana",
    });

    const setCookie = res.headers["set-cookie"] ?? [];
    const sessionCookie = setCookie.find((value) => value.startsWith(`${COOKIE_NAME}=`));
    assert.ok(sessionCookie, "debe emitir la cookie de sesión");
    assert.match(sessionCookie, /HttpOnly/i);
    assert.match(sessionCookie, /SameSite=Lax/i);
    assert.ok(!/;\s*Secure/i.test(sessionCookie));
  });

  it("devuelve el mismo error genérico para usuario inexistente y contraseña incorrecta", async () => {
    stub(User, "findOne", async () => null);
    const unknown = await request(testApp)
      .post("/users/login")
      .send({ email: "nadie@example.com", password: "StrongPass1" });

    const hash = await bcrypt.hash("OtraPass1", 4);
    stub(User, "findOne", async () => ({
      id: USER_ID,
      email: "ana@example.com",
      username: "Ana",
      password: hash,
    }));
    const wrong = await request(testApp)
      .post("/users/login")
      .send({ email: "ana@example.com", password: "StrongPass1" });

    assert.equal(unknown.status, 401);
    assert.equal(wrong.status, 401);
    assert.equal(unknown.body.message, "Credenciales inválidas");
    assert.equal(wrong.body.message, "Credenciales inválidas");
  });

  it("rechaza solicitudes sin sesión o con tokens inválidos o expirados", async () => {
    const noSession = await request(testApp).get("/users/me");
    assert.equal(noSession.status, 401);

    const badToken = await request(testApp)
      .get("/users/me")
      .set("Authorization", "Bearer token.invalido.aqui");
    assert.equal(badToken.status, 401);

    const wrongSecret = jwt.sign({ id: USER_ID }, "otro-secreto", { expiresIn: "1h" });
    const forged = await request(testApp)
      .get("/users/me")
      .set("Authorization", `Bearer ${wrongSecret}`);
    assert.equal(forged.status, 401);

    const expired = await request(testApp)
      .get("/users/me")
      .set("Cookie", `${COOKIE_NAME}=${signToken(USER_ID, { expiresIn: -10 })}`);
    assert.equal(expired.status, 401);

    const algNone = jwt.sign({ id: USER_ID }, "", { algorithm: "none" });
    const unsigned = await request(testApp)
      .get("/users/me")
      .set("Authorization", `Bearer ${algNone}`);
    assert.equal(unsigned.status, 401);
  });

  it("acepta cookie o Bearer y no devuelve campos sensibles en /users/me", async () => {
    let queryOptions;
    stub(User, "findByPk", async (id, options) => {
      queryOptions = options;
      return {
        id,
        email: "ana@example.com",
        username: "Ana",
        qrCodes: [{ id: QR_ID, content: "https://example.com", createdAt: new Date(), updatedAt: new Date() }],
      };
    });

    const withCookie = await request(testApp)
      .get("/users/me")
      .set("Cookie", cookieFor());
    assert.equal(withCookie.status, 200);
    assert.equal(withCookie.body.user.email, "ana@example.com");

    const withBearer = await request(testApp)
      .get("/users/me")
      .set("Authorization", `Bearer ${signToken()}`);
    assert.equal(withBearer.status, 200);

    assert.ok(!queryOptions.attributes.includes("password"));
    assert.ok(!queryOptions.attributes.includes("qrImage"));
    assert.ok(!queryOptions.include[0].attributes.includes("qrImage"));
    assert.equal(withCookie.body.user.password, undefined);
    assert.equal(withCookie.body.user.qrCodes[0].qrImage, undefined);
  });

  it("cierra sesión y borra la cookie", async () => {
    const res = await request(testApp)
      .post("/users/logout")
      .set("Origin", ALLOWED_ORIGIN);

    assert.equal(res.status, 200);
    const cleared = (res.headers["set-cookie"] ?? []).find((value) =>
      value.startsWith(`${COOKIE_NAME}=`)
    );
    assert.ok(cleared);
    assert.match(cleared, /Expires=Thu, 01 Jan 1970/);
  });
});

describe("Códigos QR", () => {
  it("valida el contenido al generar un QR público", async () => {
    const invalidContents = [undefined, "", "   ", 123, { a: 1 }, ["x"], "a".repeat(1501)];

    for (const content of invalidContents) {
      const res = await request(testApp).post("/qr/generate").send({ content });
      assert.equal(res.status, 400, JSON.stringify(content));
    }
  });

  it("genera un QR público como imagen PNG", async () => {
    const res = await request(testApp)
      .post("/qr/generate")
      .send({ content: "  https://example.com  " });

    assert.equal(res.status, 200);
    assert.equal(res.body.content, "https://example.com");
    assert.match(res.body.qrImage, /^data:image\/png;base64,[A-Za-z0-9+/=]+$/);
    assert.ok(res.body.qrImage.length > 500);
  });

  it("exige sesión, valida el contenido y asigna el dueño al crear un QR dinámico", async () => {
    const anonymous = await request(testApp)
      .post("/qr/dynamic/new")
      .send({ content: "https://example.com" });
    assert.equal(anonymous.status, 401);

    const invalid = await request(testApp)
      .post("/qr/dynamic/new")
      .set("Cookie", cookieFor())
      .send({ content: "   " });
    assert.equal(invalid.status, 400);

    let created;
    stub(DynamicQRCode, "create", async (data) => {
      created = data;
      return { id: QR_ID, ...data };
    });

    const res = await request(testApp)
      .post("/qr/dynamic/new")
      .set("Cookie", cookieFor())
      .send({ content: "  https://example.com/guardado  " });

    assert.equal(res.status, 201);
    assert.equal(res.body.id, QR_ID);
    assert.equal(created.ownerId, USER_ID);
    assert.equal(created.content, "https://example.com/guardado");
    assert.match(created.qrImage, /^data:image\/png;base64,/);
  });

  it("impide que un usuario actualice un QR de otro usuario", async () => {
    const anonymous = await request(testApp)
      .put(`/qr/dynamic/update/${QR_ID}`)
      .send({ newContent: "https://evil.example" });
    assert.equal(anonymous.status, 401);

    const invalidId = await request(testApp)
      .put("/qr/dynamic/update/no-es-uuid")
      .set("Cookie", cookieFor())
      .send({ newContent: "https://example.com" });
    assert.equal(invalidId.status, 400);

    const emptyContent = await request(testApp)
      .put(`/qr/dynamic/update/${QR_ID}`)
      .set("Cookie", cookieFor())
      .send({ newContent: "" });
    assert.equal(emptyContent.status, 400);

    let query;
    stub(DynamicQRCode, "findOne", async (options) => {
      query = options;
      return null;
    });

    const notOwned = await request(testApp)
      .put(`/qr/dynamic/update/${QR_ID}`)
      .set("Cookie", cookieFor())
      .send({ newContent: "https://example.com/nuevo" });
    assert.equal(notOwned.status, 404);
    assert.equal(query.where.id, QR_ID);
    assert.equal(query.where.ownerId, USER_ID);
  });

  it("actualiza solo un QR propio y regenera la imagen", async () => {
    const record = {
      content: "https://viejo.example",
      qrImage: "data:image/png;base64,old",
      saves: 0,
      async save() {
        this.saves += 1;
      },
    };
    stub(DynamicQRCode, "findOne", async () => record);

    const res = await request(testApp)
      .put(`/qr/dynamic/update/${QR_ID}`)
      .set("Cookie", cookieFor())
      .send({ newContent: "https://nuevo.example" });

    assert.equal(res.status, 200);
    assert.equal(res.body.updatedContent, "https://nuevo.example");
    assert.equal(record.content, "https://nuevo.example");
    assert.match(record.qrImage, /^data:image\/png;base64,/);
    assert.equal(record.saves, 1);
  });

  it("responde de forma segura al consultar un QR dinámico", async () => {
    const invalidId = await request(testApp).get("/qr/dynamic/no-es-uuid");
    assert.equal(invalidId.status, 400);

    stub(DynamicQRCode, "findByPk", async () => null);
    const missing = await request(testApp).get(`/qr/dynamic/${QR_ID}`);
    assert.equal(missing.status, 404);

    stub(DynamicQRCode, "findByPk", async () => ({
      id: QR_ID,
      ownerId: OTHER_USER_ID,
      content: "https://example.com",
      qrImage: "data:image/png;base64,privado",
    }));
    const found = await request(testApp).get(`/qr/dynamic/${QR_ID}`);
    assert.equal(found.status, 200);
    assert.deepEqual(found.body, { content: "https://example.com" });

    stub(console, "error", () => {});
    stub(DynamicQRCode, "findByPk", async () => {
      throw new Error("ER_DUP_ENTRY: detalle interno de SQL");
    });
    const failure = await request(testApp).get(`/qr/dynamic/${QR_ID}`);
    assert.equal(failure.status, 500);
    assert.equal(failure.body.error, "Error interno del servidor");
    assert.ok(!JSON.stringify(failure.body).includes("SQL"));
  });
});

describe("Protecciones generales de la API", () => {
  it("añade cabeceras de seguridad y oculta x-powered-by", async () => {
    const res = await request(testApp).get("/");

    assert.equal(res.status, 200);
    assert.equal(res.headers["x-powered-by"], undefined);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.ok(res.headers["content-security-policy"]);
    assert.ok(res.headers["strict-transport-security"]);
  });

  it("solo permite CORS desde orígenes de la lista blanca", async () => {
    const allowed = await request(testApp)
      .options("/users/login")
      .set("Origin", ALLOWED_ORIGIN)
      .set("Access-Control-Request-Method", "POST");
    assert.equal(allowed.headers["access-control-allow-origin"], ALLOWED_ORIGIN);
    assert.equal(allowed.headers["access-control-allow-credentials"], "true");

    const blocked = await request(testApp)
      .options("/users/login")
      .set("Origin", "https://evil.example")
      .set("Access-Control-Request-Method", "POST");
    assert.equal(blocked.headers["access-control-allow-origin"], undefined);
  });

  it("bloquea escrituras desde orígenes no permitidos", async () => {
    const res = await request(testApp)
      .post("/users/login")
      .set("Origin", "https://evil.example")
      .send({ email: "ana@example.com", password: "StrongPass1" });

    assert.equal(res.status, 403);
    assert.equal(res.body.message, "Origen no permitido");
  });

  it("rechaza cuerpos demasiado grandes y JSON mal formado", async () => {
    const tooLarge = await request(testApp)
      .post("/users/login")
      .set("Content-Type", "application/json")
      .send(JSON.stringify({ email: "ana@example.com", password: "x".repeat(20000) }));
    assert.equal(tooLarge.status, 413);
    assert.equal(tooLarge.body.message, "Solicitud demasiado grande");

    const malformed = await request(testApp)
      .post("/users/login")
      .set("Content-Type", "application/json")
      .send('{"email":');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.message, "JSON inválido");
  });

  it("devuelve 404 JSON para rutas inexistentes", async () => {
    const res = await request(testApp).get("/no-existe");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it("limita intentos de login y solicitudes de QR", async () => {
    const limitedAuthApp = createApp({
      allowedOrigins: [ALLOWED_ORIGIN],
      rateLimits: { globalMax: 1000, authMax: 2, authWindowMs: 60000, qrMax: 1000 },
    });

    const first = await request(limitedAuthApp).post("/users/login").send({});
    const second = await request(limitedAuthApp).post("/users/login").send({});
    const third = await request(limitedAuthApp).post("/users/login").send({});

    assert.equal(first.status, 400);
    assert.equal(second.status, 400);
    assert.equal(third.status, 429);
    assert.match(third.body.message, /Demasiadas solicitudes/);

    const limitedQrApp = createApp({
      allowedOrigins: [ALLOWED_ORIGIN],
      rateLimits: { globalMax: 1000, authMax: 1000, qrMax: 2, qrWindowMs: 60000 },
    });

    assert.equal((await request(limitedQrApp).post("/qr/generate").send({})).status, 400);
    assert.equal((await request(limitedQrApp).post("/qr/generate").send({})).status, 400);
    assert.equal((await request(limitedQrApp).post("/qr/generate").send({})).status, 429);
  });
});
