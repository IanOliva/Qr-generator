import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import GenerateQR from "./pages/GenerateQR";
import ManageQR from "./pages/ManageQR";
import {Toaster} from "react-hot-toast";

function App() {
  return (
    <Router>
      <Toaster position="bottom-center" reverseOrder={false}/>
      <Navbar />
      <div className="container mx-auto p-4">
        <Routes>
          <Route path="/" element={<GenerateQR />} />
          <Route path="/manage" element={<ManageQR />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
