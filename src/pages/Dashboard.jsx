import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  PackageCheck,
  PackageX,
  IndianRupee,
  Plus,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { getProducts } from "../services/api";
import "./Dashboard.css";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchInventory = async () => {
      setLoading(true);
      setError("");

      try {
        const first = await getProducts(1, 100, "");
        const allProducts = [...first.data.data];
        const totalPages = first.data.totalPages;

        for (let page = 2; page <= totalPages; page++) {
          const response = await getProducts(page, 100, "");
          allProducts.push(...response.data.data);
        }

        if (active) {
          setProducts(allProducts);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load inventory.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInventory();

    return () => {
      active = false;
    };
  }, [refresh]);

  const totalProducts = products.length;

  const inStock = products.filter((product) => product.inStock).length;

  const outOfStock = totalProducts - inStock;

  const totalValue = products.reduce(
    (sum, product) => sum + Number(product.price || 0),
    0,
  );

  const stockData = [
    { name: "In Stock", value: inStock },
    { name: "Out of Stock", value: outOfStock },
  ];

  const priceData = [...products]
    .sort((a, b) => b.price - a.price)
    .slice(0, 6)
    .map((product) => ({
      name: product.name,
      price: product.price,
    }));

  const recentProducts = [...products]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "purple",
    },
    {
      title: "In Stock",
      value: inStock,
      icon: PackageCheck,
      color: "green",
    },
    {
      title: "Out of Stock",
      value: outOfStock,
      icon: PackageX,
      color: "red",
    },
    {
      title: "Total Product Value",
      value: currency(totalValue),
      icon: IndianRupee,
      color: "blue",
    },
  ];

  return (
    <div className="sf-dashboard">
      <div className="sf-dashboard-header">
        <div>
          <span className="sf-eyebrow">INVENTORY MANAGEMENT</span>

          <h1>Inventory Overview</h1>

          <p>Monitor and manage your inventory from one place.</p>
        </div>

        <div className="sf-header-actions">
          <button
            className="sf-secondary-btn"
            onClick={() => setRefresh((prev) => prev + 1)}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link to="/add-product" className="sf-primary-btn">
            <Plus size={19} />
            Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="sf-panel sf-message">Loading inventory...</div>
      ) : error ? (
        <div className="sf-panel sf-message">
          <p>{error}</p>

          <button
            className="sf-primary-btn"
            onClick={() => setRefresh((prev) => prev + 1)}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="sf-stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="sf-stat-card" key={stat.title}>
                  <div className={`sf-stat-icon ${stat.color}`}>
                    <Icon size={23} />
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              );
            })}
          </div>

          <div className="sf-charts-grid">
            <div className="sf-panel">
              <h2>Product Price Analysis</h2>
              <p>Top six products by price</p>

              {products.length ? (
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart data={priceData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10 }}
                      interval={0}
                      tickFormatter={(name) =>
                        name.length > 12 ? name.slice(0, 12) + "..." : name
                      }
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) =>
                        value >= 1000 ? `${value / 1000}k` : value
                      }
                    />

                    <Tooltip formatter={(value) => currency(value)} />

                    <Bar
                      dataKey="price"
                      name="Price"
                      fill="#6366f1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="sf-message">No products available</div>
              )}
            </div>

            <div className="sf-panel">
              <h2>Stock Distribution</h2>
              <p>Product availability overview</p>

              {products.length ? (
                <ResponsiveContainer width="100%" height={290}>
                  <PieChart>
                    <Pie
                      data={stockData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={3}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="sf-message">No stock data available</div>
              )}
            </div>
          </div>

          <div className="sf-panel">
            <div className="sf-table-header">
              <div>
                <h2>Recent Products</h2>
                <p>Latest additions to your inventory</p>
              </div>

              <Link to="/products" className="sf-view-link">
                View All
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="sf-table-wrapper">
              <table className="sf-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {recentProducts.map((product) => (
                    <tr key={product._id}>
                      <td>{product.name}</td>

                      <td>{currency(product.price)}</td>

                      <td>
                        <span
                          className={
                            product.inStock
                              ? "sf-stock available"
                              : "sf-stock unavailable"
                          }
                        >
                          {product.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                      </td>

                      <td>
                        <Link
                          className="sf-view-link"
                          to={`/product/${product._id}`}
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {!recentProducts.length && (
                    <tr>
                      <td colSpan={4}>No products found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
