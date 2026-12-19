import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import TiltCard from "../components/TiltCard";
import {
  CopyIcon,
  DownloadIcon,
  LockIcon,
  PlusIcon,
  QrIcon,
  SaveIcon,
  ShieldCheckIcon,
  UserIcon,
} from "../components/Icons";

const formatDate = (value) => {
  if (!value) {
    return "Sin fecha";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Sin fecha";
  }
  return new Intl.DateTimeFormat("es", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const SavedQRCard = ({ qr }) => {
  const frameRef = useRef(null);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard no disponible");
      }
      await navigator.clipboard.writeText(qr.content);
      toast.success("Contenido copiado");
    } catch {
      toast.error("No se pudo copiar el contenido");
    }
  };

  const handleDownload = () => {
    const canvas = frameRef.current?.querySelector("canvas");
    if (!canvas) {
      toast.error("No se pudo preparar la descarga");
      return;
    }

    const link = document.createElement("a");
    link.download = `qr-${String(qr.id).slice(0, 8)}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <TiltCard className="qr-item glass-panel p-5" intensity={5}>
      <div className="tilt-pop-soft">
        <div className="flex items-start justify-between gap-3">
          <span className="mini-badge">
            <QrIcon className="h-3.5 w-3.5" />
            QR guardado
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={handleCopy}
            aria-label="Copiar contenido"
            title="Copiar contenido"
          >
            <CopyIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="qr-mini-frame mt-5" ref={frameRef}>
          <QRCodeCanvas
            value={qr.content}
            size={220}
            bgColor="#ffffff"
            fgColor="#070b1a"
            level="M"
            marginSize={4}
          />
        </div>

        <p
          className="mt-4 line-clamp-2 text-sm leading-relaxed break-all text-slate-200"
          title={qr.content}
        >
          {qr.content}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{formatDate(qr.createdAt)}</span>
          <button type="button" className="btn btn-ghost btn-xs" onClick={handleDownload}>
            <DownloadIcon className="h-3.5 w-3.5" />
            Descargar
          </button>
        </div>
      </div>
    </TiltCard>
  );
};

const DashboardSkeleton = () => (
  <main className="relative z-10 mx-auto max-w-6xl px-5 pt-28 pb-20 sm:px-8 lg:pt-36">
    <div className="skeleton h-8 w-44" />
    <div className="skeleton mt-5 h-12 w-3/4 max-w-xl" />
    <div className="skeleton mt-4 h-5 w-2/3 max-w-md" />
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="skeleton h-24 rounded-3xl" />
      ))}
    </div>
    <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="skeleton h-80 rounded-[1.75rem]" />
      ))}
    </div>
  </main>
);

const Dashboard = () => {
  const { user, initializing, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const userId = user?.id;

  useEffect(() => {
    if (initializing) {
      return undefined;
    }

    if (!userId) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const load = async () => {
      await refreshUser();
      if (active) {
        setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [initializing, refreshUser, userId]);

  if (initializing || loading) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    return (
      <main className="relative z-10 mx-auto flex min-h-screen max-w-2xl items-center px-5 pt-28 pb-16 sm:px-8">
        <div className="glass-panel reveal w-full rounded-[2rem] p-8 text-center sm:p-10">
          <span className="stat-icon mx-auto h-12 w-12 rounded-2xl">
            <LockIcon className="h-5 w-5" />
          </span>
          <h1 className="font-display mt-5 text-3xl font-semibold tracking-tight text-white">
            Inicia sesión para ver tus códigos
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            Tu sesión expiró o todavía no has entrado. Inicia sesión y volverás a
            tu panel al instante.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/login" className="btn btn-primary">
              Iniciar sesión
            </Link>
            <Link to="/" className="btn btn-secondary">
              Crear un QR sin cuenta
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const qrCodes = [...(user.qrCodes ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const latest = qrCodes[0];

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-5 pt-28 pb-20 sm:px-8 lg:pt-36">
      <div className="reveal flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Panel personal
          </span>
          <h1 className="font-display mt-4 text-4xl leading-tight font-semibold tracking-tight text-white sm:text-5xl">
            Hola, <span className="gradient-text">{user.username}</span>.
          </h1>
          <p className="mt-3 max-w-lg text-base text-slate-300/80">
            Aquí tienes tus códigos QR guardados. Copia su contenido o descarga
            cada uno en PNG.
          </p>
        </div>

        <Link to="/" className="btn btn-primary w-fit">
          <PlusIcon className="h-4 w-4" />
          Nuevo código QR
        </Link>
      </div>

      <div className="reveal reveal-delay-1 mt-8 grid gap-4 sm:grid-cols-3">
        <div className="glass-panel-soft stat-card flex items-center gap-3">
          <span className="stat-icon">
            <QrIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Códigos guardados
            </p>
            <p className="font-display mt-1 text-2xl font-semibold text-white">
              {qrCodes.length}
            </p>
          </div>
        </div>

        <div className="glass-panel-soft stat-card flex items-center gap-3">
          <span className="stat-icon">
            <SaveIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Último guardado
            </p>
            <p className="font-display mt-1 text-base font-semibold text-white">
              {latest ? formatDate(latest.createdAt) : "Todavía no hay"}
            </p>
          </div>
        </div>

        <div className="glass-panel-soft stat-card flex items-center gap-3">
          <span className="stat-icon">
            <ShieldCheckIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Cuenta
            </p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold text-white">
              <UserIcon className="h-4 w-4 shrink-0 text-cyan-300" />
              <span className="truncate">{user.email}</span>
            </p>
          </div>
        </div>
      </div>

      {qrCodes.length === 0 ? (
        <div className="glass-panel reveal reveal-delay-2 mt-8 rounded-[2rem] px-6 py-14 text-center sm:px-10">
          <div className="qr-mini-frame">
            <div className="qr-placeholder" style={{ width: 188 }}>
              <QrIcon className="h-20 w-20 text-indigo-950" />
            </div>
          </div>
          <h2 className="font-display mt-6 text-2xl font-semibold tracking-tight text-white">
            Aún no tienes códigos guardados
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Crea tu primer código QR, pulsa «Guardar en mi cuenta» y aparecerá
            aquí para descargarlo cuando quieras.
          </p>
          <Link to="/" className="btn btn-primary mt-6">
            <PlusIcon className="h-4 w-4" />
            Crear mi primer QR
          </Link>
        </div>
      ) : (
        <section className="reveal reveal-delay-2 mt-8" aria-label="Códigos QR guardados">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight text-white">
              Mis códigos QR
            </h2>
            <span className="text-xs text-slate-500">
              {qrCodes.length} {qrCodes.length === 1 ? "código" : "códigos"}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {qrCodes.map((qr) => (
              <SavedQRCard key={qr.id} qr={qr} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default Dashboard;
