import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-gray-600 p-4">
      <div className="container mx-auto flex justify-between">
        <Link to="/" className="text-white text-lg font-bold">QR Manager</Link>
        <div>
          <Link to="/" className="text-gray-300 hover:text-white mx-2">Generar QR</Link>
          <Link to="/manage" className="text-gray-300 hover:text-white mx-2">Mis QR</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
