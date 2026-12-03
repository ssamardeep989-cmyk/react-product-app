
import { useState } from "react";

import {
  NavLink,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  LogOut,
  Menu,
  X,
  Boxes,
  ShieldCheck,
  UserRound
} from "lucide-react";

import "./Layout.css";

function Layout({ children }) {
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    {
      label: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      label: "All Products",
      path: "/products",
      icon: Package
    },
    {
      label: "Add Product",
      path: "/add-product",
      icon: PlusCircle
    }
  ];

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const pageName =
    links.find((link) => link.path === location.pathname)
      ?.label ||
    (location.pathname.startsWith("/edit-product")
      ? "Edit Product"
      : "Product Details");

  return (
    <div className="sf-shell">

      {open && (
        <button
          className="sf-overlay"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`sf-sidebar ${open ? "sf-open" : ""}`}
      >

        <NavLink
          to="/"
          className="sf-brand"
          onClick={() => setOpen(false)}
        >
          <div className="sf-brand-icon">
            <Boxes size={26} />
          </div>

          <div>
            <strong>StockFlow</strong>
            <small>Inventory Management</small>
          </div>
        </NavLink>

        <button
          className="sf-close-menu"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X size={23} />
        </button>

        <div className="sf-nav-label">
          WORKSPACE
        </div>

        <nav className="sf-navigation">

          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `sf-nav-item ${
                    isActive ? "sf-active" : ""
                  }`
                }
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </NavLink>
            );
          })}

        </nav>

        <div className="sf-sidebar-bottom">

          <div className="sf-secure-label">
            <ShieldCheck size={19} />
            Protected Workspace
          </div>

          <button
            className="sf-logout"
            onClick={logout}
          >
            <LogOut size={20} />
            Logout
          </button>

          <small className="sf-version">
            StockFlow v1.0
          </small>

        </div>

      </aside>

      <div className="sf-workspace">

        <header className="sf-topbar">

          <div className="sf-breadcrumb">

            <button
              className="sf-menu-btn"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
              aria-expanded={open}
            >
              <Menu size={24} />
            </button>

            <span>Workspace</span>
            <span>/</span>
            <strong>{pageName}</strong>

          </div>

          <div className="sf-account">

            <div className="sf-avatar">
              <UserRound size={20} />
            </div>

            <div>
              <strong>My Account</strong>
              <small>Authenticated User</small>
            </div>

          </div>

        </header>

        <main className="sf-content">
          {children}
        </main>

        <footer className="sf-footer">
          StockFlow — Secure Product Management System
        </footer>

      </div>

    </div>
  );
}

export default Layout;
