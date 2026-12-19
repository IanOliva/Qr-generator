import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import { getErrorMessage } from "../lib/api";
import TiltCard from "../components/TiltCard";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  QrIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserIcon,
} from "../components/Icons";

const initialForm = { username: "", email: "", password: "" };

const Login = () => {
  const { user, initializing, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!initializing && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (nextMode) => {
    if (loading || nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setError("");
    setShowPassword(false);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) {
      return;
    }

    const username = form.username.trim();
    const email = form.email.trim();
    const { password } = form;

    if (mode === "register" && username.length < 2) {
      setError("Ingresa un nombre de usuario de al menos 2 caracteres.");
      return;
    }
    if (!email || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }
    if (mode === "register" && (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password))) {
      setError("La contraseña debe tener al menos 8 caracteres e incluir una letra y un número.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success("Bienvenido de nuevo");
      } else {
        await register(username, email, password);
        toast.success("Cuenta creada. Ya puedes guardar tus QR.");
      }
      navigate("/dashboard");
    } catch (err) {
      const message = getErrorMessage(
        err,
        mode === "login"
          ? "No se pudo iniciar sesión. Inténtalo de nuevo."
          : "No se pudo crear la cuenta. Inténtalo de nuevo."
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <main className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-5 pt-28 pb-16 sm:px-8">
      <div className="grid w-full items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="reveal hidden lg:block">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Acceso seguro
          </span>
          <h1 className="font-display mt-5 text-5xl leading-[1.05] font-semibold tracking-tight text-white">
            Tus códigos QR, <span className="gradient-text">siempre a mano.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300/85">
            Inicia sesión para guardar tus códigos, encontrarlos en tu panel y
            descargarlos cuando los necesites.
          </p>

          <div className="mt-9 space-y-5">
            <div className="feature-item">
              <span className="feature-icon">
                <QrIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Tu colección en un solo lugar
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  Guarda cada QR y descárgalo de nuevo en cualquier momento.
                </p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feature-icon">
                <ShieldCheckIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Sesión protegida
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  Usamos cookies HttpOnly y contraseñas cifradas con hash.
                </p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feature-icon">
                <SparklesIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Listo para compartir
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  Descarga tus códigos en PNG con un solo clic.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              <CheckIcon className="h-3.5 w-3.5 text-cyan-300" />
              Sin tarjeta
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              <CheckIcon className="h-3.5 w-3.5 text-cyan-300" />
              Sin anuncios
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              <CheckIcon className="h-3.5 w-3.5 text-cyan-300" />
              Cancela cuando quieras
            </span>
          </div>
        </section>

        <section className="reveal reveal-delay-1 mx-auto w-full max-w-md lg:max-w-none">
          <TiltCard className="glass-panel rounded-[2rem] p-6 sm:p-8" intensity={7}>
            <div className="tilt-pop-soft">
              <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
                <span className="eyebrow">
                  <span className="eyebrow-dot" />
                  Cuenta QR Manager
                </span>
              </div>

              <div className="auth-tabs" role="group" aria-label="Elegir modo de acceso">
                <button
                  type="button"
                  className={`auth-tab ${mode === "login" ? "is-active" : ""}`}
                  onClick={() => switchMode("login")}
                  aria-pressed={mode === "login"}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  className={`auth-tab ${mode === "register" ? "is-active" : ""}`}
                  onClick={() => switchMode("register")}
                  aria-pressed={mode === "register"}
                >
                  Crear cuenta
                </button>
              </div>

              <h2 className="font-display mt-6 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {isRegister
                  ? "Regístrate para guardar y descargar tus códigos QR."
                  : "Entra para ver y gestionar tus códigos guardados."}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                {isRegister && (
                  <div>
                    <label htmlFor="username" className="field-label">
                      Nombre de usuario
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500">
                        <UserIcon className="h-5 w-5" />
                      </span>
                      <input
                        id="username"
                        name="username"
                        type="text"
                        className="field pl-12"
                        placeholder="Tu nombre"
                        value={form.username}
                        onChange={updateField("username")}
                        autoComplete="username"
                        maxLength={50}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="field-label">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500">
                      <MailIcon className="h-5 w-5" />
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="field pl-12"
                      placeholder="tu@correo.com"
                      value={form.email}
                      onChange={updateField("email")}
                      autoComplete="email"
                      maxLength={254}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="field-label">
                    Contraseña
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500">
                      <LockIcon className="h-5 w-5" />
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="field pr-12 pl-12"
                      placeholder={isRegister ? "Mínimo 8 caracteres" : "Tu contraseña"}
                      value={form.password}
                      onChange={updateField("password")}
                      autoComplete={isRegister ? "new-password" : "current-password"}
                      maxLength={200}
                    />
                    <button
                      type="button"
                      className="field-action"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {isRegister && (
                    <p className="mt-2 text-xs text-slate-400">
                      Usa al menos 8 caracteres, con una letra y un número.
                    </p>
                  )}
                </div>

                {error && (
                  <p role="alert" className="form-error">
                    <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                  {loading
                    ? "Procesando..."
                    : isRegister
                      ? "Crear cuenta"
                      : "Iniciar sesión"}
                  {!loading && <ArrowRightIcon className="h-4 w-4" />}
                </button>
              </form>

              <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
                {isRegister ? (
                  <>
                    ¿Ya tienes cuenta?{" "}
                    <button
                      type="button"
                      className="font-semibold text-cyan-300 hover:text-cyan-200"
                      onClick={() => switchMode("login")}
                    >
                      Inicia sesión
                    </button>
                  </>
                ) : (
                  <>
                    ¿No tienes cuenta?{" "}
                    <button
                      type="button"
                      className="font-semibold text-cyan-300 hover:text-cyan-200"
                      onClick={() => switchMode("register")}
                    >
                      Regístrate gratis
                    </button>
                  </>
                )}
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-500">
                <LockIcon className="h-3.5 w-3.5" />
                <span>Conexión protegida y datos cifrados</span>
              </div>
            </div>
          </TiltCard>

          <p className="mt-4 text-center text-sm text-slate-400">
            <Link to="/" className="inline-flex items-center gap-1.5 hover:text-cyan-200">
              <ArrowRightIcon className="h-4 w-4 rotate-180" />
              Volver al generador
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
