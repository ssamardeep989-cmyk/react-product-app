import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Package, Plus, LogOut } from "lucide-react";
import "./Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">

        <NavLink
          to="/"
          className="navbar-brand"
          onClick={closeMenu}
        >
          <Package size={28} />

          <span>Product</span>

          <span className="navbar-brand-accent">
            App
          </span>
        </NavLink>

        <nav
          className={`navbar-links ${isOpen ? "is-open" : ""}`}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar-link ${isActive ? "is-active" : ""}`
            }
            onClick={closeMenu}
          >
            Products
          </NavLink>

          <NavLink
            to="/add-product"
            className={({ isActive }) =>
              `navbar-link ${isActive ? "is-active" : ""}`
            }
            onClick={closeMenu}
          >
            Add Product
          </NavLink>
        </nav>

        <div className="navbar-actions">

          <NavLink
            to="/add-product"
            className="navbar-cta"
            onClick={closeMenu}
          >
            <Plus size={18} />
            <span>New Product</span>
          </NavLink>

          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

      </div>
    </header>
  );
};

export default Navbar;