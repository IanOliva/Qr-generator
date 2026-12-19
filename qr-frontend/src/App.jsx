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
              background: "rgba(8, 13, 34, 0.92)",
              color: "#e2e8f0",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              borderRadius: "1rem",
              backdropFilter: "blur(16px)",
              boxShadow: "0 18px 48px -18px rgba(0, 0, 0, 0.9)",
              fontSize: "0.86rem",
              fontWeight: 600,
              padding: "0.8rem 1rem",
            },
            success: {
              iconTheme: { primary: "#22d3ee", secondary: "#061021" },
            },
            error: {
              iconTheme: { primary: "#fb7185", secondary: "#061021" },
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
          <footer className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 text-center text-xs text-slate-500 sm:px-8">
            QR Manager · Crea, guarda y comparte códigos QR.
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
