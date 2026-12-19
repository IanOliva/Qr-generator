import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../lib/api";
import useAuth from "../hooks/useAuth";
import TiltCard from "../components/TiltCard";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  LinkIcon,
  SaveIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "../components/Icons";

const MAX_BYTES = 1500;
const encoder = new TextEncoder();

const GenerateQR = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [qr, setQr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const byteLength = useMemo(() => encoder.encode(input.trim()).length, [input]);
  const overLimit = byteLength > MAX_BYTES;
  const shownError = overLimit
    ? `El contenido ocupa ${byteLength} bytes. El máximo es ${MAX_BYTES}.`
    : error;

  const handleInputChange = (event) => {
    setInput(event.target.value);
    setSaved(false);
    if (error) {
      setError("");
    }
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    if (loading) {
      return;
    }

    const content = input.trim();
    if (!content) {
      setError("Escribe un enlace o texto para crear tu código QR.");
      return;
    }

    if (overLimit) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/qr/generate", { content });
      setQr({ content: data.content, qrImage: data.qrImage });
      setSaved(false);
      toast.success("Código QR listo");
    } catch (err) {
      const message = getErrorMessage(
        err,
        "No se pudo conectar con el servidor. Inténtalo de nuevo."
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!qr || saving) {
      return;
    }

    setSaving(true);
    setError("");
    try {
      await api.post("/qr/dynamic/new", { content: qr.content });
      await refreshUser();
      setSaved(true);
      toast.success("QR guardado en tu cuenta");
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.error("Tu sesión expiró. Inicia sesión de nuevo.");
        navigate("/login");
        return;
      }
      const message = getErrorMessage(err, "No se pudo guardar el QR. Inténtalo de nuevo.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-5 pt-28 pb-20 sm:px-8 lg:pt-36">
      <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        <section className="reveal">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Generador QR gratuito
          </span>

          <h1 className="font-display mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-5xl xl:text-[3.7rem]">
            Crea códigos QR <span className="gradient-text">que destacan.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300/85 sm:text-lg">
            Convierte cualquier enlace o texto en un QR nítido, listo para descargar
            o guardar en tu cuenta. Sin registro para empezar.
          </p>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300/80">
            <span className="inline-flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-cyan-300" />
              Descarga en PNG
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-cyan-300" />
              Sin marcas de agua
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-cyan-300" />
              Cuenta opcional
            </span>
          </div>

          <form onSubmit={handleGenerate} className="glass-panel mt-8 rounded-3xl p-5 sm:p-6" noValidate>
            <label htmlFor="qr-content" className="field-label">
              Contenido del código
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-4 left-4 text-slate-500">
                <LinkIcon className="h-5 w-5" />
              </span>
              <textarea
                id="qr-content"
                className="field min-h-[112px] resize-none pl-12"
                placeholder="https://tu-sitio.com, un mensaje, un email..."
                value={input}
                onChange={handleInputChange}
                maxLength={1500}
                autoComplete="off"
                spellCheck="false"
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-4 text-xs text-slate-400">
              <span>Enlaces, texto libre o datos de contacto.</span>
              <span className={overLimit ? "font-bold text-rose-300" : ""}>
                {byteLength}/{MAX_BYTES}
              </span>
            </div>

            {shownError && (
              <p role="alert" className="form-error mt-4">
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{shownError}</span>
              </p>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                className="btn btn-primary flex-1 sm:min-w-[190px] sm:flex-none"
                disabled={loading || overLimit}
              >
                {loading ? "Generando..." : "Generar código QR"}
                {!loading && <ArrowRightIcon className="h-4 w-4" />}
              </button>

              {qr && user && (
                <button
                  type="button"
                  className="btn btn-secondary flex-1 sm:flex-none"
                  onClick={handleSave}
                  disabled={saving || saved}
                >
                  {saved ? (
                    <CheckIcon className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <SaveIcon className="h-4 w-4" />
                  )}
                  {saved
                    ? "Guardado en tu cuenta"
                    : saving
                      ? "Guardando..."
                      : "Guardar en mi cuenta"}
                </button>
              )}

              {qr && !user && (
                <Link to="/login" className="btn btn-secondary flex-1 sm:flex-none">
                  <ShieldCheckIcon className="h-4 w-4" />
                  Inicia sesión para guardar
                </Link>
              )}
            </div>

            {qr && user && !saved && (
              <p className="mt-3 text-xs text-slate-400">
                Se guardará en tu panel para descargarlo cuando quieras.
              </p>
            )}
          </form>
        </section>

        <section className="reveal reveal-delay-1" aria-label="Vista previa del código QR">
          <div className="preview-shell">
            <div className="preview-backplate preview-backplate-two" aria-hidden="true" />
            <div className="preview-backplate preview-backplate-one" aria-hidden="true" />

            <TiltCard className="preview-card glass-panel" intensity={9}>
              <div className="tilt-pop">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-[0.18em] text-cyan-200/80 uppercase">
                      Vista previa
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {qr ? "Tu código está listo" : "Mueve el cursor para inclinar"}
                    </p>
                  </div>
                  <span className="mini-badge">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                    3D
                  </span>
                </div>

                <div className="qr-frame">
                  {loading && <span className="qr-scanline" aria-hidden="true" />}
                  {qr ? (
                    <img src={qr.qrImage} alt={`Código QR que contiene: ${qr.content}`} />
                  ) : (
                    <div className="qr-placeholder" aria-label="Código QR de ejemplo">
                      <QRCodeSVG
                        value="https://qr-manager.app"
                        size={220}
                        bgColor="transparent"
                        fgColor="#0b1026"
                        level="M"
                        marginSize={2}
                      />
                    </div>
                  )}
                </div>

                <div className="mx-auto mt-5 max-w-[280px] text-center">
                  <p className="truncate text-sm font-semibold text-slate-200">
                    {qr ? qr.content : "Tu QR aparecerá aquí"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {qr
                      ? "Descárgalo en PNG o guárdalo en tu cuenta."
                      : "Escribe un enlace o texto y pulsa Generar."}
                  </p>
                </div>

                {qr && (
                  <a
                    href={qr.qrImage}
                    download="qr-manager.png"
                    className="btn btn-primary mt-5 w-full"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Descargar PNG
                  </a>
                )}
              </div>
            </TiltCard>

            <div className="float-chip float-chip--top">
              <SparklesIcon className="h-4 w-4 text-cyan-300" />
              Alta resolución
            </div>
            <div className="float-chip float-chip--bottom">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-300" />
              Listo para imprimir
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default GenerateQR;
