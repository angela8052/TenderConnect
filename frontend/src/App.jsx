import React, { useState } from "react";
import { Routes, Route, NavLink, useLocation } from "react-router-dom";

import {
  Menu,
  X,
  Home as HomeIcon,
  Search,
  Bell,
  FileText,
  Building2,
  Users,
  LogIn,
  UserPlus,
  LayoutDashboard
} from "lucide-react";

import Notifications from "./pages/Notifications";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tenders from "./pages/Tenders";
import Apply from "./pages/Apply";
import MyBids from "./pages/MyBids";
import AdminDashboard from "./pages/AdminDashboard";
import SupplierDashboard from "./pages/SupplierDashboard";
import OrganisationDashboard from "./pages/organisationDashboard";
import TenderDetails from "./pages/TenderDetails";
import ForgotPassword from "./pages/ForgotPassword";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const links = [
    { name: "Home", path: "/", icon: HomeIcon },
    { name: "Tenders", path: "/tenders", icon: Search },
    { name: "My Bids", path: "/my-bids", icon: FileText },
    { name: "Notifications", path: "/notifications", icon: Bell },
    { name: "Supplier Dashboard", path: "/supplier-dashboard", icon: LayoutDashboard },
    { name: "Organisation Dashboard", path: "/organisation-dashboard", icon: Building2 },
    { name: "Admin Dashboard", path: "/admin-dashboard", icon: LayoutDashboard },
    { name: "Supplier Registration", path: "/register?role=supplier", icon: UserPlus },
    { name: "Organisation Registration", path: "/register?role=organisation", icon: Building2 },
    { name: "Login", path: "/login", icon: LogIn },
  ];

  const linkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "11px 14px",
    borderRadius: "7px",
    textDecoration: "none",
    color: isActive ? "#102a43" : "#ffffff",
    background: isActive ? "#5eead4" : "transparent",
    fontWeight: isActive ? "bold" : "500",
    fontSize: "14px"
  });

  return (
    <nav style={{
      background: "#102a43",
      color: "white",
      padding: "14px 5%",
      position: "relative",
      zIndex: 1000
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <NavLink
          to="/"
          onClick={() => setMenuOpen(false)}
          style={{
            color: "#5eead4",
            fontSize: "23px",
            fontWeight: "bold",
            textDecoration: "none"
          }}
        >
          TenderConnect
        </NavLink>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#5eead4",
            color: "#102a43",
            border: "none",
            padding: "10px 15px",
            borderRadius: "7px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "8px",
          paddingTop: "18px"
        }}>
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMenuOpen(false)}
                style={linkStyle}
              >
                <Icon size={18} />
                {link.name}
              </NavLink>
            );
          })}
        </div>
      )}
    </nav>
  );
}

function App() {
  const location = useLocation();

  return (
    <>
      <Navbar key={location.pathname + location.search} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tenders" element={<Tenders />} />
        <Route path="/apply/:id" element={<Apply />} />
        <Route path="/my-bids" element={<MyBids />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/supplier-dashboard" element={<SupplierDashboard />} />
        <Route path="/organisation-dashboard" element={<OrganisationDashboard />} />
        <Route path="/tender/:id" element={<TenderDetails />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>
    </>
  );
}

export default App;