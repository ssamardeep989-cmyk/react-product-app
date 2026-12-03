
import { useEffect, useState } from "react";
import {
  useParams,
  useNavigate,
  Link
} from "react-router-dom";

import {
  getProductById,
  deleteProduct
} from "../services/api";

import toast from "react-hot-toast";
import Swal from "sweetalert2";

import {
  ArrowLeft,
  Package,
  IndianRupee,
  Boxes,
  TriangleAlert,
  CheckCircle,
  XCircle,
  Pencil,
  Trash2,
  CalendarDays,
  Clock,
  Fingerprint,
  LoaderCircle,
  ShieldCheck
} from "lucide-react";

import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getProductById(id);

        if (active) {
          setProduct(response.data.data);
        }

      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message ||
            "Unable to load product details"
          );
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const currency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(value);

  const formatDate = (value) => {
    if (!value) return "Not available";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const handleDelete = async () => {
    if (deleting) return;

    const result = await Swal.fire({
      title: "Delete this product?",
      text: "This product will be permanently removed from your inventory.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete product",
      cancelButtonText: "Cancel",
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    setDeleting(true);

    try {
      await deleteProduct(id);

      toast.success("Product deleted successfully");

      navigate("/products");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to delete product"
      );

    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="sf-details-state">
        <LoaderCircle
          size={38}
          className="sf-details-spinner"
        />

        <h2>Loading Product</h2>
        <p>Retrieving inventory information...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="sf-details-state">
        <TriangleAlert size={42} color="#dc2626" />

        <h2>Unable to Load Product</h2>

        <p>{error || "Product not found"}</p>

        <Link
          to="/products"
          className="sf-details-primary"
        >
          <ArrowLeft size={18} />
          Back to Products
        </Link>
      </div>
    );
  }

  const hasQuantity =
    product.quantity != null &&
    Number.isSafeInteger(product.quantity) &&
    product.quantity >= 0;

  const quantity = hasQuantity
    ? product.quantity
    : null;

  const threshold = product.lowStockThreshold ?? 5;

  const stockStatus =
    !hasQuantity
      ? "Unknown"
      : quantity === 0
      ? "Out of Stock"
      : quantity <= threshold
      ? "Low Stock"
      : "In Stock";

  const stockClass =
    stockStatus === "In Stock"
      ? "available"
      : stockStatus === "Low Stock"
      ? "low"
      : stockStatus === "Out of Stock"
      ? "unavailable"
      : "unknown";

  const inventoryValue = hasQuantity
    ? product.price * quantity
    : null;

  const scaleMaximum = Math.max(
    quantity ?? 0,
    threshold * 2,
    10
  );

  const stockPercentage = hasQuantity
    ? (quantity / scaleMaximum) * 100
    : 0;

  const thresholdPercentage =
    (threshold / scaleMaximum) * 100;

  return (
    <div className="sf-details-page">

      <Link
        to="/products"
        className="sf-details-back"
      >
        <ArrowLeft size={18} />
        Back to Products
      </Link>

      <div className="sf-details-heading">

        <div>
          <h1>Product Details</h1>
          <p>
            View and manage product inventory information.
          </p>
        </div>

        <div className="sf-details-secure">
          <ShieldCheck size={18} />
          Protected Inventory
        </div>

      </div>

      {!hasQuantity && (
        <div className="sf-details-notice">
          <TriangleAlert size={22} />

          <div>
            <strong>Quantity not recorded</strong>

            <p>
              This product was created before quantity
              tracking was introduced. Edit the product
              to enter its actual available quantity.
            </p>
          </div>
        </div>
      )}

      <div className="sf-details-grid">

        <div className="sf-details-main">

          <div className="sf-details-card">

            <div className="sf-details-hero">

              <div className="sf-details-product-icon">
                <Package size={46} />
              </div>

              <div className="sf-details-product-name">

                <span>PRODUCT OVERVIEW</span>

                <h2>{product.name}</h2>

                <div
                  className={`sf-details-status ${stockClass}`}
                >

                  {stockStatus === "In Stock" && (
                    <CheckCircle size={16} />
                  )}

                  {stockStatus === "Low Stock" && (
                    <TriangleAlert size={16} />
                  )}

                  {stockStatus === "Out of Stock" && (
                    <XCircle size={16} />
                  )}

                  {stockStatus}

                </div>

              </div>

            </div>

            <div className="sf-details-metrics">

              <div className="sf-details-metric">

                <div className="sf-metric-icon purple">
                  <IndianRupee size={22} />
                </div>

                <span>Unit Price</span>

                <h3>{currency(product.price)}</h3>

                <small>Price per product unit</small>

              </div>

              <div className="sf-details-metric">

                <div className="sf-metric-icon blue">
                  <Boxes size={22} />
                </div>

                <span>Available Quantity</span>

                <h3>
                  {hasQuantity
                    ? `${quantity} units`
                    : "Not recorded"}
                </h3>

                <small>Current inventory count</small>

              </div>

              <div className="sf-details-metric">

                <div className="sf-metric-icon orange">
                  <TriangleAlert size={22} />
                </div>

                <span>Low-stock Threshold</span>

                <h3>{threshold} units</h3>

                <small>Inventory warning limit</small>

              </div>

              <div className="sf-details-metric">

                <div className="sf-metric-icon green">
                  <Package size={22} />
                </div>

                <span>Stock Status</span>

                <h3>{stockStatus}</h3>

                <small>Calculated automatically</small>

              </div>

            </div>

            <div className="sf-details-value">

              <div className="sf-details-value-icon">
                <IndianRupee size={30} />
              </div>

              <div>

                <span>Total Inventory Value</span>

                <h2>
                  {hasQuantity
                    ? currency(inventoryValue)
                    : "Not available"}
                </h2>

                <p>
                  {hasQuantity
                    ? `${currency(product.price)} × ${quantity} units`
                    : "Enter quantity to calculate inventory value"}
                </p>

              </div>

            </div>

          </div>

          <div className="sf-details-card">

            <div className="sf-details-section-title">
              <Boxes size={22} />
              <h2>Inventory Health</h2>
            </div>

            <p className="sf-details-muted">
              Monitor available stock against your configured
              low-stock threshold.
            </p>

            {hasQuantity ? (
              <>

                <div className="sf-health-header">

                  <span>Available Stock</span>

                  <strong>{quantity} units</strong>

                </div>

                <div className="sf-health-track">

                  <div
                    className={`sf-health-fill ${stockClass}`}
                    style={{
                      width: `${stockPercentage}%`
                    }}
                  />

                  <div
                    className="sf-health-marker"
                    style={{
                      left: `${thresholdPercentage}%`
                    }}
                  />

                </div>

                <div className="sf-health-labels">

                  <span>0 units</span>

                  <span>
                    Threshold: {threshold}
                  </span>

                  <span>
                    {scaleMaximum} units
                  </span>

                </div>

                <div
                  className={`sf-health-message ${stockClass}`}
                >

                  {stockStatus === "In Stock" &&
                    "Stock is above the configured low-stock threshold."}

                  {stockStatus === "Low Stock" &&
                    "Stock is running low. Consider replenishing inventory."}

                  {stockStatus === "Out of Stock" &&
                    "No units are available. Inventory replenishment is required."}

                </div>

              </>
            ) : (
              <div className="sf-health-message unknown">
                Inventory health cannot be calculated
                until quantity is recorded.
              </div>
            )}

          </div>

        </div>

        <div className="sf-details-sidebar">

          <div className="sf-details-card">

            <div className="sf-details-section-title">
              <Fingerprint size={21} />
              <h2>Product Information</h2>
            </div>

            <div className="sf-details-meta">

              <Fingerprint size={18} />

              <div>
                <span>Product ID</span>
                <strong>{product._id}</strong>
              </div>

            </div>

            <div className="sf-details-meta">

              <CalendarDays size={18} />

              <div>
                <span>Created On</span>
                <strong>
                  {formatDate(product.createdAt)}
                </strong>
              </div>

            </div>

            <div className="sf-details-meta">

              <Clock size={18} />

              <div>
                <span>Last Updated</span>
                <strong>
                  {formatDate(product.updatedAt)}
                </strong>
              </div>

            </div>

          </div>

          <div className="sf-details-card">

            <div className="sf-details-section-title">
              <Pencil size={20} />
              <h2>Quick Actions</h2>
            </div>

            <p className="sf-details-muted">
              Manage this product and its inventory.
            </p>

            <div className="sf-details-actions">

              <Link
                to={`/edit-product/${product._id}`}
                className="sf-details-primary"
              >
                <Pencil size={18} />
                Edit Product
              </Link>

              <button
                type="button"
                className="sf-details-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={18} />

                {deleting
                  ? "Deleting..."
                  : "Delete Product"}
              </button>

              <Link
                to="/products"
                className="sf-details-secondary"
              >
                <ArrowLeft size={18} />
                All Products
              </Link>

            </div>

          </div>

          <div className="sf-details-security-card">

            <ShieldCheck size={30} />

            <h3>Authenticated Access</h3>

            <p>
              Product operations require JWT authentication.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ProductDetails;
