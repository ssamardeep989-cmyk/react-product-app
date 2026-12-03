
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { getProducts, deleteProduct } from "../services/api";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
  Package,
  PackageCheck,
  PackageX,
  TriangleAlert,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Boxes,
  IndianRupee,
  LoaderCircle,
  Filter,
  X
} from "lucide-react";

import "./ProductList.css";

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

const statusConfig = {
  in_stock: {
    label: "In Stock",
    className: "available"
  },
  low_stock: {
    label: "Low Stock",
    className: "low"
  },
  out_of_stock: {
    label: "Out of Stock",
    className: "unavailable"
  },
  unknown: {
    label: "Not Recorded",
    className: "unknown"
  }
};

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getProducts(1, 100, "");

        const firstPage = response.data;
        const allProducts = [...firstPage.data];

        for (
          let currentPage = 2;
          currentPage <= firstPage.totalPages;
          currentPage++
        ) {
          const nextResponse = await getProducts(
            currentPage,
            100,
            ""
          );

          if (!active) return;

          allProducts.push(
            ...nextResponse.data.data
          );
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
        }

      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message ||
            "Unable to retrieve products"
          );
        }

      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const stats = useMemo(() => {
    return {
      total: products.length,

      inStock: products.filter(
        (p) => getStockStatus(p) === "in_stock"
      ).length,

      lowStock: products.filter(
        (p) => getStockStatus(p) === "low_stock"
      ).length,

      outOfStock: products.filter(
        (p) => getStockStatus(p) === "out_of_stock"
      ).length,

      unknown: products.filter(
        (p) => getStockStatus(p) === "unknown"
      ).length,

      totalUnits: products.reduce(
        (sum, p) =>
          sum + (hasQuantity(p) ? p.quantity : 0),
        0
      ),

      totalValue: products.reduce(
        (sum, p) =>
          sum +
          (hasQuantity(p)
            ? p.price * p.quantity
            : 0),
        0
      )
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesFilter =
        filter === "all" ||
        getStockStatus(product) === filter;

      return matchesSearch && matchesFilter;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name);

        case "name_desc":
          return b.name.localeCompare(a.name);

        case "price_asc":
          return a.price - b.price;

        case "price_desc":
          return b.price - a.price;

        case "quantity_asc":
          if (!hasQuantity(a)) {
            return hasQuantity(b) ? 1 : 0;
          }

          if (!hasQuantity(b)) return -1;

          return a.quantity - b.quantity;

        case "quantity_desc":
          if (!hasQuantity(a)) {
            return hasQuantity(b) ? 1 : 0;
          }

          if (!hasQuantity(b)) return -1;

          return b.quantity - a.quantity;

        case "oldest":
          return (
            new Date(a.createdAt || 0) -
            new Date(b.createdAt || 0)
          );

        default:
          return (
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
          );
      }
    });

    return result;
  }, [products, search, filter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex =
    (currentPage - 1) * pageSize;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + pageSize
  );

  const handleDelete = async (product) => {
    if (deletingId) return;

    const result = await Swal.fire({
      title: "Delete Product?",
      text: `Are you sure you want to permanently delete "${product.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    setDeletingId(product._id);

    try {
      await deleteProduct(product._id);

      setProducts((previous) =>
        previous.filter(
          (p) => p._id !== product._id
        )
      );

      setPage(1);

      toast.success(
        "Product deleted successfully"
      );

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to delete product"
      );

    } finally {
      setDeletingId(null);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("all");
    setSortBy("newest");
    setPage(1);
  };

  const summaryCards = [
    {
      label: "Total Products",
      value: stats.total,
      icon: Package,
      color: "purple"
    },
    {
      label: "In Stock",
      value: stats.inStock,
      icon: PackageCheck,
      color: "green"
    },
    {
      label: "Low Stock",
      value: stats.lowStock,
      icon: TriangleAlert,
      color: "orange"
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      icon: PackageX,
      color: "red"
    }
  ];

  if (loading) {
    return (
      <div className="sf-products-state">

        <LoaderCircle
          size={38}
          className="sf-products-spinner"
        />

        <h2>Loading Inventory</h2>

        <p>
          Retrieving your products from the database.
        </p>

      </div>
    );
  }

  if (error) {
    return (
      <div className="sf-products-state">

        <TriangleAlert
          size={42}
          color="#dc2626"
        />

        <h2>Unable to Load Inventory</h2>

        <p>{error}</p>

        <button
          className="sf-products-primary"
          onClick={() =>
            setRefreshKey((key) => key + 1)
          }
        >
          <RefreshCw size={17} />
          Try Again
        </button>

      </div>
    );
  }

  return (
    <div className="sf-products-page">

      <div className="sf-products-heading">

        <div>

          <span className="sf-products-eyebrow">
            INVENTORY MANAGEMENT
          </span>

          <h1>All Products</h1>

          <p>
            Manage, monitor and organize your inventory
            from one place.
          </p>

        </div>

        <div className="sf-products-header-actions">

          <button
            type="button"
            className="sf-products-secondary"
            disabled={Boolean(deletingId)}
            onClick={() =>
              setRefreshKey((key) => key + 1)
            }
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/add-product"
            className="sf-products-primary"
          >
            <Plus size={20} />
            Add Product
          </Link>

        </div>

      </div>

      <div className="sf-products-stats">

        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="sf-products-stat"
              key={item.label}
            >

              <div
                className={`sf-products-stat-icon ${item.color}`}
              >
                <Icon size={23} />
              </div>

              <span>{item.label}</span>

              <h2>{item.value}</h2>

              <small>Product records</small>

            </div>
          );
        })}

      </div>

      <div className="sf-products-overview">

        <div className="sf-products-overview-card">

          <div className="sf-products-overview-icon blue">
            <Boxes size={26} />
          </div>

          <div>

            <span>Recorded Inventory Units</span>

            <h2>
              {stats.totalUnits.toLocaleString("en-IN")}
            </h2>

            <small>
              Total available units with recorded quantities
            </small>

          </div>

        </div>

        <div className="sf-products-overview-card">

          <div className="sf-products-overview-icon purple">
            <IndianRupee size={26} />
          </div>

          <div>

            <span>Recorded Inventory Value</span>

            <h2>{currency(stats.totalValue)}</h2>

            <small>
              Total unit price × available quantity
            </small>

          </div>

        </div>

      </div>

      {stats.unknown > 0 && (
        <div className="sf-products-notice">

          <TriangleAlert size={22} />

          <div>

            <strong>
              {stats.unknown} product(s) require inventory information
            </strong>

            <p>
              These older products have no recorded quantity.
              Their units and values are excluded from inventory totals.
            </p>

          </div>

          <button
            onClick={() => {
              setFilter("unknown");
              setPage(1);
            }}
          >
            View Products
          </button>

        </div>
      )}

      <div className="sf-products-table-card">

        <div className="sf-products-table-heading">

          <div>

            <h2>Product Inventory</h2>

            <p>
              Search, filter and manage product records.
            </p>

          </div>

          <span className="sf-products-count">
            {products.length} Products
          </span>

        </div>

        <div className="sf-products-toolbar">

          <div className="sf-products-search">

            <Search size={19} />

            <input
              type="search"
              aria-label="Search products"
              placeholder="Search product name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

          </div>

          <div className="sf-products-filter">

            <Filter size={17} />

            <select
              aria-label="Filter by stock status"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Stock Statuses
              </option>

              <option value="in_stock">
                In Stock
              </option>

              <option value="low_stock">
                Low Stock
              </option>

              <option value="out_of_stock">
                Out of Stock
              </option>

              <option value="unknown">
                Not Recorded
              </option>
            </select>

          </div>

          <select
            className="sf-products-sort"
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">
              Newest First
            </option>

            <option value="oldest">
              Oldest First
            </option>

            <option value="name_asc">
              Name: A to Z
            </option>

            <option value="name_desc">
              Name: Z to A
            </option>

            <option value="price_asc">
              Price: Low to High
            </option>

            <option value="price_desc">
              Price: High to Low
            </option>

            <option value="quantity_asc">
              Quantity: Low to High
            </option>

            <option value="quantity_desc">
              Quantity: High to Low
            </option>
          </select>

          {(search ||
            filter !== "all" ||
            sortBy !== "newest") && (

            <button
              className="sf-products-clear"
              onClick={clearFilters}
            >
              <X size={16} />
              Clear
            </button>

          )}

        </div>

        {visibleProducts.length === 0 ? (

          <div className="sf-products-empty">

            <div className="sf-products-empty-icon">
              <Package size={42} />
            </div>

            <h3>
              {products.length === 0
                ? "No Products Yet"
                : "No Matching Products"}
            </h3>

            <p>
              {products.length === 0
                ? "Add your first product to start managing inventory."
                : "Try changing your search or stock filters."}
            </p>

            {products.length === 0 ? (

              <Link
                to="/add-product"
                className="sf-products-primary"
              >
                <Plus size={18} />
                Add First Product
              </Link>

            ) : (

              <button
                className="sf-products-secondary"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            )}

          </div>

        ) : (

          <div className="sf-products-table-scroll">

            <table className="sf-products-table">

              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Threshold</th>
                  <th>Stock Status</th>
                  <th>Inventory Value</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {visibleProducts.map((product) => {
                  const status =
                    statusConfig[getStockStatus(product)];

                  return (
                    <tr key={product._id}>

                      <td>

                        <Link
                          to={`/product/${product._id}`}
                          className="sf-products-name"
                        >

                          <div className="sf-products-item-icon">
                            <Package size={22} />
                          </div>

                          <div>

                            <strong>
                              {product.name}
                            </strong>

                            <small>
                              ID: {product._id.slice(-8).toUpperCase()}
                            </small>

                          </div>

                        </Link>

                      </td>

                      <td className="sf-products-money">
                        {currency(product.price)}
                      </td>

                      <td>

                        <strong>
                          {hasQuantity(product)
                            ? product.quantity
                            : "—"}
                        </strong>

                        {hasQuantity(product) && (
                          <small className="sf-products-unit">
                            units
                          </small>
                        )}

                      </td>

                      <td>
                        {product.lowStockThreshold ?? 5}
                      </td>

                      <td>

                        <span
                          className={`sf-products-status ${status.className}`}
                        >

                          <span className="sf-products-status-dot" />

                          {status.label}

                        </span>

                      </td>

                      <td className="sf-products-money">

                        {hasQuantity(product)
                          ? currency(
                              product.price *
                              product.quantity
                            )
                          : "—"}

                      </td>

                      <td>

                        <div className="sf-products-actions">

                          <Link
                            to={`/product/${product._id}`}
                            className="sf-products-action view"
                            title="View Product"
                            aria-label={`View ${product.name}`}
                          >
                            <Eye size={18} />
                          </Link>

                          <Link
                            to={`/edit-product/${product._id}`}
                            className="sf-products-action edit"
                            title="Edit Product"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            type="button"
                            className="sf-products-action delete"
                            title="Delete Product"
                            aria-label={`Delete ${product.name}`}
                            disabled={Boolean(deletingId)}
                            onClick={() =>
                              handleDelete(product)
                            }
                          >

                            {deletingId === product._id ? (

                              <LoaderCircle
                                size={17}
                                className="sf-products-spinner"
                              />

                            ) : (

                              <Trash2 size={17} />

                            )}

                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

        <div className="sf-products-pagination">

          <p>
            Showing{" "}
            <strong>
              {filteredProducts.length === 0
                ? 0
                : startIndex + 1}
            </strong>
            {" "}to{" "}
            <strong>
              {Math.min(
                startIndex + pageSize,
                filteredProducts.length
              )}
            </strong>
            {" "}of{" "}
            <strong>
              {filteredProducts.length}
            </strong>
            {" "}products
          </p>

          <div className="sf-products-pagination-controls">

            <select
              aria-label="Products per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>

            <button
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
            >
              <ChevronLeft size={19} />
            </button>

            <span className="sf-products-page-number">
              {currentPage} / {totalPages}
            </span>

            <button
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
            >
              <ChevronRight size={19} />
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ProductList;
