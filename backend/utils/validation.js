const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const MAX_QR_BYTES = 1500;

const isString = (value) => typeof value === "string";

export const validateRegistration = (body = {}) => {
  const username = isString(body.username) ? body.username.trim() : "";
  const email = isString(body.email) ? body.email.trim().toLowerCase() : "";
  const password = isString(body.password) ? body.password : "";

  if (!username || !email || !password) {
    return { error: "Todos los campos son obligatorios" };
  }

  if (username.length < 2 || username.length > 50) {
    return { error: "El nombre de usuario debe tener entre 2 y 50 caracteres" };
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Ingresa un correo electrónico válido" };
  }

  if (password.length < 8 || password.length > 72) {
    return { error: "La contraseña debe tener entre 8 y 72 caracteres" };
  }

  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { error: "La contraseña debe incluir al menos una letra y un número" };
  }

  return { value: { username, email, password } };
};

export const validateLogin = (body = {}) => {
  const email = isString(body.email) ? body.email.trim().toLowerCase() : "";
  const password = isString(body.password) ? body.password : "";

  if (!email || !password) {
    return { error: "Correo y contraseña son obligatorios" };
  }

  if (email.length > 254 || password.length > 200) {
    return { error: "Credenciales inválidas" };
  }

  return { value: { email, password } };
};

export const validateQrContent = (content) => {
  if (!isString(content) || !content.trim()) {
    return { error: "El contenido es obligatorio" };
  }

  const value = content.trim();

  if (Buffer.byteLength(value, "utf8") > MAX_QR_BYTES) {
    return {
      error: `El contenido no puede superar ${MAX_QR_BYTES} bytes`,
    };
  }

  return { value };
};

export const isUuid = (value) =>
  isString(value) && UUID_PATTERN.test(value);
