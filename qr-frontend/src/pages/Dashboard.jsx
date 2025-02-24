import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { QRCodeCanvas } from "qrcode.react";
const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const token = localStorage.getItem('tokenqruser'); // Obtener el token del localStorage
       
      if (!token) {
        toast.error("No estás autenticado. Inicia sesión.");
        return; // Si no hay token, no hacer la solicitud
      }

      try {
        const response = await axios.get('http://localhost:3000/users/me', {
          headers: {
            Authorization: `Bearer ${token}`, // Incluir el token en el encabezado
          },
        });

        setUser(response.data.user); // Suponiendo que la respuesta tiene la estructura { user: { ... } }
        
        setLoading(false); // Cambiar el estado de loading a false
      } catch (error) {
        console.error("Error al obtener los datos del usuario:", error);
        toast.error("Error al obtener los datos del usuario.");
        setLoading(false); // Cambiar el estado de loading a false
      }
    };

    getUser(); // Llamar a la función para obtener datos
  }, []); // Solo se ejecuta una vez al montar el componente

  if (loading) {
    return <div>Cargando...</div>; // Mostrar un indicador de carga mientras se obtienen los datos
  }

  if (!user) {
    return <div>No se encontraron datos del usuario.</div>; // Manejo en caso de no tener datos
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">Mis Códigos QR</h1>

      {user ? (
        <table className="min-w-1/2 mx-auto border border-gray-300 mt-4">
          <thead>
            <tr className="bg-gray-200">
              <th className="border px-4 py-2">QR</th>
              <th className="border px-4 py-2">Contenido</th>
              
            </tr>
          </thead>
          <tbody>
            {user.qrCodes.length > 0 ? (
              user.qrCodes.map((qr) => (
                <tr key={qr.id} className="text-center">
                  <td className="border px-4 py-2">
                    <QRCodeCanvas value={qr.content} size={100} />
                  </td>
                  <td className="border px-4 py-2">{qr.content}</td>
                  
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="border px-4 py-2 text-center">
                  No tienes códigos QR creados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      ) : (
        <p>Cargando datos...</p>
      )}
    </div>
  );
};

export default Dashboard;
