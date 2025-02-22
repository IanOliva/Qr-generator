import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const ManageQR = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Por favor, ingresa un correo y contraseña.");
      return;
    }

    try {
      const response = await fetch("https://qr-generator-weld-two.vercel.app/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error("Error en la autenticación");
      }

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        
        setIsLoggedIn(true);
        // Redirigir al usuario al dashboard
        navigate("/dashboard");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Error en la solicitud de login:", error);
      toast.error("Error en la conexión con el servidor");
    }
   
  };

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto p-4 w-1/2 h-100 my-30 flex flex-col justify-center items-center gap-10 bg-white-200 rounded-md bg-clip-padding backdrop-filter backdrop-blur-sm bg-opacity-20 border border-gray-100">
        <h1 className="text-2xl font-bold">Iniciar Sesión</h1>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            className="border p-2 w-full mb-2"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            className="border p-2 w-full mb-2"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="bg-green-500 text-white px-4 py-2">
            Iniciar Sesión
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Panel de Gestión de QR</h1>
      <p>Bienvenido, puedes ver y gestionar tus QR aquí.</p>
      {/* Aquí puedes agregar una tabla o lista con los QR generados */}
    </div>
  );
};

export default ManageQR;
