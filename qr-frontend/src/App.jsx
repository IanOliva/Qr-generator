import { useState } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const API_URL = "http://localhost:3000/qr/generate";

  const generateQR = async () => {
    if (!url) {
      alert("Por favor ingresa una URL válida.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: url }),
      });

      const data = await response.json();
      setLoading(false);

      if (data.qrImage) {
        setQrData(data.qrImage);
      } else {
        alert("Error al generar el QR.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Hubo un problema con la solicitud.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h2 className="text-2xl font-bold mb-4">Generador de Código QR</h2>

      <div className="flex gap-2">
        <input
          type="text"
          className="border p-2 rounded w-80"
          placeholder="Ingresa una URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={generateQR}
          disabled={loading}
        >
          {loading ? "Generando..." : "Generar QR"}
        </button>
      </div>

      {qrData && (
        <div className="mt-6 bg-white p-4 rounded shadow-md text-center">
          <h3 className="text-lg font-semibold">Código QR generado:</h3>
          <img src={qrData} alt="Código QR" className="mt-2 mx-auto border p-2" />
        </div>
      )}
    </div>
  );
}

export default App;
