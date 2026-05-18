import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">✅ TaskFlow</Link>
      <ul className="navbar-links">
        <li><Link to="/">All Tasks</Link></li>
        <li><Link to="/create">+ New Task</Link></li>
      </ul>
    </nav>
  );
}

export default Navbar;
