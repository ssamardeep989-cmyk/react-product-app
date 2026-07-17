import  { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

// Pure UI — no API calls, no route changes. Adjust the two <NavLink> paths
// below only if your actual routes differ from "/" and "/add-product".
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
          <span>Product</span>
<span className="navbar-brand-accent">App</span>
        </NavLink>

        <nav className={`navbar-links ${isOpen ? 'is-open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
            onClick={closeMenu}
          >
            Products
          </NavLink>
          <NavLink
            to="/add-product"
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
            onClick={closeMenu}
          >
            Add product
          </NavLink>
        </nav>

        <NavLink to="/add-product" className="navbar-cta" onClick={closeMenu}>
          + New product
        </NavLink>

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
