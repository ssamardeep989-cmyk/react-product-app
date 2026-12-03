
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  PackageCheck,
  PackageX,
  IndianRupee,
  Boxes,
  TriangleAlert,
  Plus,
  ArrowUpRight,
  RefreshCw,
  LoaderCircle,
  CheckCircle,
  Pencil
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
  Legend
} from "recharts";

import { getProducts } from "../services/api";
import "./Dashboard.css";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);

const hasQuantity = (product) =>
  Number.isSafeInteger(product.quantity) &&
  product.quantity >= 0;

const getStockStatus = (product) => {
  if (!hasQuantity(product)) return "unknown";
  if (product.quantity === 0) return "out_of_stock";

  if (
    product.quantity <=
    (product.lowStockThreshold ?? 5)
  ) {
    return "low_stock";
  }

  return "in_stock";
};

const stockConfig = {
  in_stock: {
    label: "In Stock",
    className: "available",
    color: "#16a34a"
  },
  low_stock: {
    label: "Low Stock",
    className: "low",
    color: "#f59e0b"
  },
  out_of_stock: {
    label: "Out of Stock",
    className: "unavailable",
    color: "#dc2626"
  },
  unknown: {
    label: "Not Recorded",
    className: "unknown",
    color: "#94a3b8"
  }
};

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchInventory = async () => {
      setLoading(true);
      setError("");

      try {
        const first = await getProducts(1, 100, "");

        const allProducts = [...first.data.data];

        for (
          let page = 2;
          page <= first.data.totalPages;
          page++
        ) {
          if (!active) return;

          const response = await getProducts(
            page,
            100,
            ""
          );

          allProducts.push(...response.data.data);
        }

        if (active) {
          const uniqueProducts = Array.from(
            new Map(
              allProducts.map((product) => [
                product._id,
                product
              ])
            ).values()
          );

          setProducts(uniqueProducts);
          setLastUpdated(new Date());
        }

      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load inventory."
          );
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

  const analytics = useMemo(() => {
    const totalProducts = products.length;

    const inStock = products.filter(
      (p) => getStockStatus(p) === "in_stock"
    ).length;

    const lowStock = products.filter(
      (p) => getStockStatus(p) === "low_stock"
    ).length;

    const outOfStock = products.filter(
      (p) => getStockStatus(p) === "out_of_stock"
    ).length;

    const unknown = products.filter(
      (p) => getStockStatus(p) === "unknown"
    ).length;

    const totalUnits = products.reduce(
      (sum, product) =>
        sum +
        (hasQuantity(product)
          ? product.quantity
          : 0),
      0
    );

    const totalValue = products.reduce(
      (sum, product) =>
        sum +
        (hasQuantity(product)
          ? product.price * product.quantity
          : 0),
      0
    );

    const recordedProducts = totalProducts - unknown;

    const healthPercentage = recordedProducts
      ? Math.round(
          (inStock / recordedProducts) * 100
        )
      : null;

    return {
      totalProducts,
      inStock,
      lowStock,
      outOfStock,
      unknown,
      totalUnits,
      totalValue,
      healthPercentage
    };
  }, [products]);

  const stockData = [
    {
      name: "In Stock",
      value: analytics.inStock,
      color: "#16a34a"
    },
    {
      name: "Low Stock",
      value: analytics.lowStock,
      color: "#f59e0b"
    },
    {
      name: "Out of Stock",
      value: analytics.outOfStock,
      color: "#dc2626"
    },
    {
      name: "Not Recorded",
      value: analytics.unknown,
      color: "#94a3b8"
    }
  ].filter((item) => item.value > 0);

  const valueData = products
    .filter(hasQuantity)
    .map((product) => ({
      name: product.name,
      value: product.price * product.quantity
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const inventoryAlerts = products
    .filter((product) => {
      const status = getStockStatus(product);

      return (
        status === "low_stock" ||
        status === "out_of_stock"
      );
    })
    .sort((a, b) => a.quantity - b.quantity);

  const recentProducts = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Products",
      value: analytics.totalProducts,
      icon: Package,
      color: "purple",
      description: "All product records"
    },
    {
      title: "Total Inventory Units",
      value: analytics.totalUnits.toLocaleString("en-IN"),
      icon: Boxes,
      color: "blue",
      description: "Recorded available units"
    },
    {
      title: "Healthy Stock",
      value: analytics.inStock,
      icon: PackageCheck,
      color: "green",
      description: "Above low-stock threshold"
    },
    {
      title: "Low Stock",
      value: analytics.lowStock,
      icon: TriangleAlert,
      color: "orange",
      description: "Requires attention"
    },
    {
      title: "Out of Stock",
      value: analytics.outOfStock,
      icon: PackageX,
      color: "red",
      description: "No available units"
    },
    {
      title: "Recorded Inventory Value",
      value: currency(analytics.totalValue),
      icon: IndianRupee,
      color: "purple",
      description: "Unit price × quantity"
    }
  ];

  return (
    <div className="sf-dashboard">

      <div className="sf-dashboard-header">

        <div>

          <span className="sf-eyebrow">
            INVENTORY MANAGEMENT
          </span>

          <h1>Inventory Overview</h1>

          <p>
            Monitor inventory value, stock levels
            and product availability.
          </p>

          {lastUpdated && !error && !loading && (
            <span className="sf-last-updated">
              <span className="sf-live-dot" />

              Last refreshed:{" "}
              {lastUpdated.toLocaleTimeString("en-IN")}
            </span>
          )}

        </div>

        <div className="sf-header-actions">

          <button
            className="sf-secondary-btn"
            onClick={() =>
              setRefresh((prev) => prev + 1)
            }
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/add-product"
            className="sf-primary-btn"
          >
            <Plus size={19} />
            Add Product
          </Link>

        </div>

      </div>

      {loading ? (

        <div className="sf-panel sf-message">

          <LoaderCircle
            size={36}
            className="sf-dashboard-spinner"
          />

          <h2>Loading Inventory</h2>

          <p>
            Retrieving your inventory information...
          </p>

        </div>

      ) : error ? (

        <div className="sf-panel sf-message">

          <TriangleAlert
            size={36}
            color="#dc2626"
          />

          <h2>Unable to Load Inventory</h2>

          <p>{error}</p>

          <button
            className="sf-primary-btn"
            onClick={() =>
              setRefresh((prev) => prev + 1)
            }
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
                <div
                  className="sf-stat-card"
                  key={stat.title}
                >

                  <div
                    className={`sf-stat-icon ${stat.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <p>{stat.title}</p>

                  <h2>{stat.value}</h2>

                  <small className="sf-stat-description">
                    {stat.description}
                  </small>

                </div>
              );
            })}

          </div>

          {analytics.unknown > 0 && (

            <div className="sf-dashboard-notice">

              <TriangleAlert size={24} />

              <div>

                <strong>
                  {analytics.unknown} product(s)
                  have missing quantity information
                </strong>

                <p>
                  Update these products to include
                  their quantities and inventory values
                  in dashboard calculations.
                </p>

              </div>

              <Link
                to="/products"
                className="sf-view-link"
              >
                Manage Products
                <ArrowUpRight size={16} />
              </Link>

            </div>

          )}

          <div className="sf-panel sf-health-panel">

            <div className="sf-health-overview">

              <div>

                <span className="sf-eyebrow">
                  INVENTORY HEALTH
                </span>

                <h2>
                  {analytics.healthPercentage === null
                    ? "Not Available"
                    : `${analytics.healthPercentage}% Healthy Stock`}
                </h2>

                <p>
                  Percentage of products with recorded
                  quantities above their low-stock thresholds.
                </p>

              </div>

              <div className="sf-health-icon">
                <PackageCheck size={32} />
              </div>

            </div>

            <div
              className="sf-dashboard-health-track"
              role="progressbar"
              aria-label="Healthy stock percentage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                analytics.healthPercentage ?? undefined
              }
            >

              <div
                className="sf-dashboard-health-fill"
                style={{
                  width: `${analytics.healthPercentage ?? 0}%`
                }}
              />

            </div>

            <div className="sf-health-footer">

              <span>
                {analytics.inStock} healthy products
              </span>

              <span>
                {inventoryAlerts.length} require attention
              </span>

            </div>

          </div>

          <div className="sf-charts-grid">

            <div className="sf-panel">

              <h2>Inventory Valuation</h2>

              <p>
                Top six products by total inventory value
              </p>

              {valueData.length > 0 ? (

                <ResponsiveContainer
                  width="100%"
                  height={300}
                >

                  <BarChart
                    data={valueData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 5,
                      bottom: 10
                    }}
                  >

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
                        name.length > 10
                          ? name.slice(0, 10) + "..."
                          : name
                      }
                    />

                    <YAxis
                      width={65}
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) => {
                        if (value >= 10000000) {
                          return `₹${Number(
                            (value / 10000000).toFixed(1)
                          )}Cr`;
                        }

                        if (value >= 100000) {
                          return `₹${Number(
                            (value / 100000).toFixed(1)
                          )}L`;
                        }

                        if (value >= 1000) {
                          return `₹${Number(
                            (value / 1000).toFixed(1)
                          )}k`;
                        }

                        return `₹${value}`;
                      }}
                    />

                    <Tooltip
                      formatter={(value) => [
                        currency(value),
                        "Inventory Value"
                      ]}
                    />

                    <Bar
                      dataKey="value"
                      name="Inventory Value"
                      fill="#6366f1"
                      radius={[7, 7, 0, 0]}
                      maxBarSize={65}
                    />

                  </BarChart>

                </ResponsiveContainer>

              ) : (

                <div className="sf-message">
                  No recorded inventory values available.
                </div>

              )}

            </div>

            <div className="sf-panel">

              <h2>Stock Distribution</h2>

              <p>
                Product-wise inventory availability
              </p>

              {stockData.length > 0 ? (

                <ResponsiveContainer
                  width="100%"
                  height={300}
                >

                  <PieChart>

                    <Pie
                      data={stockData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="48%"
                      outerRadius="75%"
                      paddingAngle={3}
                    >

                      {stockData.map((item) => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              ) : (

                <div className="sf-message">
                  No stock data available.
                </div>

              )}

            </div>

          </div>

          <div className="sf-panel sf-alerts-panel">

            <div className="sf-table-header">

              <div>

                <div className="sf-alert-heading">

                  <TriangleAlert
                    size={22}
                    color="#d97706"
                  />

                  <h2>Inventory Alerts</h2>

                </div>

                <p>
                  Products requiring stock replenishment
                </p>

              </div>

              <span className="sf-alert-count">
                {inventoryAlerts.length} Alerts
              </span>

            </div>

            {inventoryAlerts.length > 0 ? (

              <div className="sf-alert-list">

                {inventoryAlerts
                  .slice(0, 5)
                  .map((product) => {

                    const status =
                      stockConfig[getStockStatus(product)];

                    return (
                      <div
                        className="sf-alert-item"
                        key={product._id}
                      >

                        <div
                          className={`sf-alert-icon ${status.className}`}
                        >
                          <Package size={23} />
                        </div>

                        <div className="sf-alert-info">

                          <strong>
                            {product.name}
                          </strong>

                          <small>
                            {product.quantity} units remaining
                            {" · "}
                            Threshold:{" "}
                            {product.lowStockThreshold ?? 5}
                          </small>

                        </div>

                        <span
                          className={`sf-stock ${status.className}`}
                        >
                          {status.label}
                        </span>

                        <Link
                          to={`/edit-product/${product._id}`}
                          className="sf-alert-action"
                        >
                          <Pencil size={15} />
                          Update Stock
                        </Link>

                      </div>
                    );
                  })}

                {inventoryAlerts.length > 5 && (

                  <Link
                    to="/products"
                    className="sf-view-link"
                  >
                    View all inventory products
                    <ArrowUpRight size={16} />
                  </Link>

                )}

              </div>

            ) : (

              <div className="sf-no-alerts">

                <CheckCircle
                  size={34}
                  color="#16a34a"
                />

                <h3>No Recorded Stock Alerts</h3>

                <p>
                  {analytics.totalProducts === 0
                    ? "Add products to begin monitoring inventory."
                    : analytics.unknown > 0
                    ? "No alerts among products with recorded quantities."
                    : "All recorded products have healthy stock levels."}
                </p>

              </div>

            )}

          </div>

          <div className="sf-panel">

            <div className="sf-table-header">

              <div>

                <h2>Recent Products</h2>

                <p>
                  Latest additions to your inventory
                </p>

              </div>

              <Link
                to="/products"
                className="sf-view-link"
              >
                View All
                <ArrowUpRight size={16} />
              </Link>

            </div>

            <div className="sf-table-wrapper">

              <table className="sf-table">

                <thead>

                  <tr>
                    <th>Product Name</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Stock Status</th>
                    <th>Inventory Value</th>
                    <th>Action</th>
                  </tr>

                </thead>

                <tbody>

                  {recentProducts.map((product) => {
                    const status =
                      stockConfig[getStockStatus(product)];

                    return (
                      <tr key={product._id}>

                        <td>

                          <div className="sf-recent-product">

                            <div className="sf-recent-icon">
                              <Package size={19} />
                            </div>

                            <strong>
                              {product.name}
                            </strong>

                          </div>

                        </td>

                        <td>
                          {currency(product.price)}
                        </td>

                        <td>
                          {hasQuantity(product)
                            ? product.quantity
                            : "—"}
                        </td>

                        <td>

                          <span
                            className={`sf-stock ${status.className}`}
                          >
                            {status.label}
                          </span>

                        </td>

                        <td>

                          {hasQuantity(product)
                            ? currency(
                                product.price *
                                product.quantity
                              )
                            : "—"}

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
                    );
                  })}

                  {!recentProducts.length && (

                    <tr>
                      <td colSpan={6}>
                        No products found.
                      </td>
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
