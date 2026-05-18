import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreateTask from "./pages/CreateTask";
import EditTask from "./pages/EditTask";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/create"      element={<CreateTask />} />
          <Route path="/edit/:id"    element={<EditTask />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
