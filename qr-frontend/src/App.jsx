import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Background from "./components/Background.jsx";
import AuthProvider from "./context/AuthProvider";
import GenerateQR from "./pages/GenerateQR";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="bottom-right"
          reverseOrder={false}
          toastOptions={{
            duration: 3500,
            style: {
              background: "#0c130f",
              color: "#d7e6d9",
              border: "1px solid #3f5b49",
              borderRadius: "2px",
              boxShadow: "4px 4px 0 rgba(0, 0, 0, 0.6)",
              fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
              fontSize: "0.8rem",
              fontWeight: 600,
              padding: "0.8rem 1rem",
            },
            success: {
              iconTheme: { primary: "#7dff72", secondary: "#061007" },
            },
            error: {
              iconTheme: { primary: "#ff6b6b", secondary: "#061007" },
            },
          }}
        />
        <Background />
        <Navbar />
        <div className="relative z-10 flex min-h-screen flex-col">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<GenerateQR />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <footer className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 text-center text-[0.68rem] tracking-[0.08em] text-dim uppercase sm:px-8">
            QR Manager · Crea, guarda y comparte códigos QR.
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
