import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import GenerateQR from "./pages/GenerateQR";
import ManageQR from "./pages/ManageQR";
import Dashboard from "./pages/Dashboard";
import {Toaster} from "react-hot-toast";
import Background from "./components/Background.jsx";
function App() {
  return (
    <Router>
      
      <Toaster position="bottom-center" reverseOrder={false}/>
      <Navbar />
      <Background/>
      <div>
        <Routes>
          <Route path="/" element={<GenerateQR />} />
          <Route path="/manage" element={<ManageQR />} />
          <Route path="/dashboard" element={<Dashboard />} />

        </Routes>
      </div>
      
    </Router>
  );
}

export default App;
