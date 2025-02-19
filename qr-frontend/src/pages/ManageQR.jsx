import { useState } from "react";

const ManageQR = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulación de autenticación (puedes conectar con tu API)
    if (email === "admin@example.com" && password === "123456") {
      setIsLoggedIn(true);
    } else {
      alert("Credenciales incorrectas");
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
