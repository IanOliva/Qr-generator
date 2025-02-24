import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axios, { AxiosHeaders } from "axios";
const Login = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Por favor, ingresa un correo y contraseña.");
      return;
    }



    try {
      const response = await axios.post(
        "http://localhost:3000/users/login",
        { email, password },
      );

      if (response.data.user) {
        localStorage.setItem("tokenqruser", response.data.token);
        setUser(response.data.user);
        toast.success(response.data.message);
        setIsLoggedIn(true);
        navigate("/dashboard"); // 🔥 Redirigir al dashboard
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error en el login:", error);
      toast.error("Error al iniciar sesión");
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


};

export default Login;
