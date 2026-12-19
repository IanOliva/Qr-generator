import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import LogoMark from "./LogoMark";
import { CloseIcon, MenuIcon } from "./Icons";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (path) => location.pathname === path;
  const closeMenu = () => setMobileOpen(false);

  const handleLogout = async () => {
    if (loggingOut) {
      return;
    }

    setLoggingOut(true);
    try {
      await logout();
      toast.success("Sesión cerrada");
      closeMenu();
      navigate("/");
    } catch {
      toast.error("No se pudo cerrar la sesión");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <nav className="nav-shell mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={closeMenu}>
          <LogoMark className="h-9 w-9" />
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            QR{" "}<span className="text-cyan-300">Manager</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1.5 md:flex">
          <Link to="/" className={`nav-link ${isActive("/") ? "is-active" : ""}`}>
            Generador
          </Link>
          {user && (
            <Link
              to="/dashboard"
              className={`nav-link ${isActive("/dashboard") ? "is-active" : ""}`}
            >
              Mis códigos
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="mr-1 flex items-center gap-2 text-sm text-slate-400">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xs font-bold text-cyan-200">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[140px] truncate">{user.username}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Saliendo..." : "Cerrar sesión"}
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Iniciar sesión
            </Link>
          )}
        </div>

        <button
          type="button"
          className="icon-btn md:hidden"
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="nav-shell mx-auto mt-2 max-w-6xl rounded-2xl p-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className={`nav-link ${isActive("/") ? "is-active" : ""}`}
              onClick={closeMenu}
            >
              Generador
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className={`nav-link ${isActive("/dashboard") ? "is-active" : ""}`}
                onClick={closeMenu}
              >
                Mis códigos
              </Link>
            )}
            <div className="mt-2 border-t border-white/10 pt-3">
              {user ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm w-full"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? "Saliendo..." : "Cerrar sesión"}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="btn btn-primary btn-sm w-full"
                  onClick={closeMenu}
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
