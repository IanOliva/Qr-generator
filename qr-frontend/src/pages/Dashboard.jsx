import { useEffect, useState } from "react";

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("https://qr-generator-weld-two.vercel.app/users/me", {
          method: "GET",
          credentials: "include", // 🔥 Incluir cookies en la solicitud
        });

        const data = await response.json();

        if (data.success) {
          setUser(data.user);
        } else {
          console.error("Error obteniendo los datos del usuario");
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchUserData();
  }, []);

  if (!user) {
    return <div>Cargando datos del usuario...</div>;
  }

  return (
    <div>
      <h1>Bienvenido, {user.username}!</h1>
      <p>Email: {user.email}</p>
      <p>ID: {user.id}</p>
    </div>
  );
};

export default Dashboard;
