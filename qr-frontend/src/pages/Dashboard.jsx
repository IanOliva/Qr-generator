import { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get("https://qr-generator-weld-two.vercel.app/users/me", {
          withCredentials: true, // 🔥 Permitir el envío de cookies
        });

        setUser(response.data);
      } catch (error) {
        console.error("Error obteniendo datos del usuario:", error);
      }
    };

    fetchUserData();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      {user ? <p>Bienvenido, {user.username}</p> : <p>Cargando usuario...</p>}
    </div>
  );
};

export default Dashboard;
