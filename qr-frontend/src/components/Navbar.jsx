import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("tokenqruser");
    setIsLoggedIn(!!token); // Si hay token, isLoggedIn será true
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("tokenqruser"); // Eliminar token del almacenamiento local
    setIsLoggedIn(false);
    navigate("/login"); // Redirigir al login
  };

  return (
    <nav className="bg-gray-600 p-4">
      <div className="container mx-auto flex justify-between">
        <Link to="/" className="text-white text-lg font-bold">QR Manager</Link>
        <div>
          <Link to="/" className="text-gray-300 hover:text-white mx-2">Generar QR</Link>

          {isLoggedIn ? (
            <button 
              onClick={handleLogout} 
              className="text-gray-300 hover:text-white mx-2"
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="text-gray-300 hover:text-white mx-2">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
