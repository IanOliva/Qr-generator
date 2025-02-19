import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react"; // Importación corregida
import axios from "axios";
import toast from "react-hot-toast";

const GenerateQR = () => {
  const [input, setInput] = useState("");
  const [qr, setQr] = useState(null);

  const generateQRCode = async () => {
    if (!input.trim()) {
      toast.error("Por favor, ingrese un contenido para generar el QR.");
      return;
    }

    try {
      const response = await axios.post("https://qr-generator-weld-two.vercel.app/qr/generate", { content: input });
      setQr(response.data.content);
      toast.success("QR generado exitosamente.");
    } catch (error) {
      toast.error("Error generando QR: " + (error.response?.data?.message || "Inténtalo de nuevo."));
    }
  };

  return (
    <section className="container mx-auto p-4 w-1/2 h-100 my-30 flex items-center gap-10 bg-white-200 rounded-md bg-clip-padding backdrop-filter backdrop-blur-sm bg-opacity-20 border border-gray-100">
      <div className="w-full">
        <h1 className="text-4xl font-bold mb-4">Generar Código QR</h1>
        <input
          type="text"
          className="border p-2 w-full mb-2"
          placeholder="Ingrese el contenido"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded-lg transition-all duration-150 active:scale-95 active:translate-y-1 hover:bg-blue-600"
          onClick={generateQRCode}
        >
          Generar QR
        </button>

      </div>
      <div className="w-full">
        {qr && (
          <div className="mt-4">
            <h2 className="text-lg font-bold text-center">Código QR generado:</h2>
            <QRCodeCanvas value={qr} size={200} className="mx-auto" />
          </div>
        )}
      </div>
    </section>
  );
};

export default GenerateQR;
