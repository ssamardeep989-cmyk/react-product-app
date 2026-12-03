
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getProductById, updateProduct } from "../services/api";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Pencil,
  Save,
  Package,
  Boxes,
  IndianRupee,
  TriangleAlert,
  CheckCircle,
  XCircle,
  LoaderCircle
} from "lucide-react";

import "./EditProduct.css";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [legacyProduct, setLegacyProduct] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    quantity: "",
    lowStockThreshold: "5"
  });

  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      setFetching(true);
      setError("");

      try {
        const response = await getProductById(id);
        const product = response.data.data;

        if (!active) return;

        setLegacyProduct(product.quantity == null);

        setFormData({
          name: product.name ?? "",
          price: String(product.price ?? ""),
          quantity: String(product.quantity ?? ""),
          lowStockThreshold: String(
            product.lowStockThreshold ?? 5
          )
        });

      } catch (error) {
        if (!active) return;

        setError(
          error.response?.data?.message ||
          "Unable to load product details"
        );

      } finally {
        if (active) setFetching(false);
      }
    };

    fetchProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const quantity = Number(formData.quantity);
  const price = Number(formData.price);
  const threshold = Number(formData.lowStockThreshold);

  const validQuantity =
    formData.quantity.trim() !== "" &&
    Number.isSafeInteger(quantity) &&
    quantity >= 0;

  const validPrice =
    formData.price.trim() !== "" &&
    Number.isFinite(price) &&
    price >= 0;

  const validThreshold =
    formData.lowStockThreshold.trim() !== "" &&
    Number.isSafeInteger(threshold) &&
    threshold >= 0;

  const stockStatus =
    !validQuantity || !validThreshold
      ? "Not Specified"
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

  const inventoryValue =
    validQuantity && validPrice
      ? price * quantity
      : 0;

  const currency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(value);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }

    if (!validPrice) {
      toast.error("Enter a valid product price");
      return;
    }

    if (!validQuantity) {
      toast.error("Enter a valid whole-number quantity");
      return;
    }

    if (!validThreshold) {
      toast.error("Enter a valid low-stock threshold");
      return;
    }

    setLoading(true);

    try {
      await updateProduct(id, {
        name: formData.name.trim(),
        price,
        quantity,
        lowStockThreshold: threshold
      });

      toast.success("Product updated successfully");

      navigate("/products");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to update product"
      );

    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="sf-edit-loading">
        <LoaderCircle
          size={36}
          className="sf-edit-spinner"
        />
        <h3>Loading Product</h3>
        <p>Please wait while we retrieve product details.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sf-edit-error">
        <TriangleAlert size={42} />
        <h2>Unable to Load Product</h2>
        <p>{error}</p>

        <Link
          to="/products"
          className="sf-submit-btn"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="sf-add-page">

      <Link
        to="/products"
        className="sf-back-link"
      >
        <ArrowLeft size={17} />
        Back to Products
      </Link>

      <div className="sf-add-heading">

        <div className="sf-add-heading-icon">
          <Pencil size={27} />
        </div>

        <div>
          <h1>Edit Product</h1>
          <p>
            Update product details and manage available inventory.
          </p>
        </div>

      </div>

      {legacyProduct && (
        <div className="sf-legacy-notice">
          <TriangleAlert size={22} />

          <div>
            <strong>Inventory information required</strong>

            <p>
              This product was created before quantity tracking
              was introduced. Enter its actual available quantity
              to enable accurate inventory management.
            </p>
          </div>
        </div>
      )}

      <div className="sf-add-grid">

        <form
          className="sf-add-card"
          onSubmit={handleSubmit}
        >

          <div className="sf-add-section">

            <h2>
              <Package size={20} />
              Product Information
            </h2>

            <p>Update the basic details of your product.</p>

          </div>

          <div className="sf-add-field">

            <label htmlFor="edit-name">
              Product Name *
            </label>

            <input
              id="edit-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={150}
              required
            />

          </div>

          <div className="sf-add-field">

            <label htmlFor="edit-price">
              Unit Price (₹) *
            </label>

            <input
              id="edit-price"
              type="number"
              name="price"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              required
            />

          </div>

          <div className="sf-add-divider" />

          <div className="sf-add-section">

            <h2>
              <Boxes size={20} />
              Inventory Management
            </h2>

            <p>
              Update stock quantity and low-stock alert limits.
            </p>

          </div>

          <div className="sf-add-fields-grid">

            <div className="sf-add-field">

              <label htmlFor="edit-quantity">
                Available Quantity *
              </label>

              <input
                id="edit-quantity"
                type="number"
                name="quantity"
                min="0"
                step="1"
                max={Number.MAX_SAFE_INTEGER}
                placeholder="Enter actual quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
              />

              <small>
                Current number of available units.
              </small>

            </div>

            <div className="sf-add-field">

              <label htmlFor="edit-threshold">
                Low Stock Threshold *
              </label>

              <input
                id="edit-threshold"
                type="number"
                name="lowStockThreshold"
                min="0"
                step="1"
                max={Number.MAX_SAFE_INTEGER}
                value={formData.lowStockThreshold}
                onChange={handleChange}
                required
              />

              <small>
                Quantity at which low-stock status begins.
              </small>

            </div>

          </div>

          <div className="sf-add-actions">

            <Link
              to="/products"
              className="sf-cancel-btn"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="sf-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle
                  size={18}
                  className="sf-edit-spinner"
                />
              ) : (
                <Save size={18} />
              )}

              {loading
                ? "Updating Product..."
                : "Update Product"}

            </button>

          </div>

        </form>

        <div className="sf-add-preview">

          <div className="sf-add-card">

            <h2>Updated Product Summary</h2>

            <p className="sf-preview-description">
              Preview your changes before saving.
            </p>

            <div className="sf-preview-product">

              <div className="sf-preview-icon">
                <Package size={32} />
              </div>

              <h3>
                {formData.name.trim() || "Product Name"}
              </h3>

              <span>
                {validPrice ? currency(price) : "—"}
                {" / unit"}
              </span>

            </div>

            <div className="sf-preview-row">

              <span>Available quantity</span>

              <strong>
                {validQuantity
                  ? `${quantity} units`
                  : "—"}
              </strong>

            </div>

            <div className="sf-preview-row">

              <span>Low-stock threshold</span>

              <strong>
                {validThreshold
                  ? `${threshold} units`
                  : "—"}
              </strong>

            </div>

            <div className="sf-preview-row">

              <span>Stock status</span>

              <span
                className={`sf-add-status ${stockClass}`}
              >

                {stockStatus === "In Stock" && (
                  <CheckCircle size={15} />
                )}

                {stockStatus === "Low Stock" && (
                  <TriangleAlert size={15} />
                )}

                {stockStatus === "Out of Stock" && (
                  <XCircle size={15} />
                )}

                {stockStatus}

              </span>

            </div>

            <div className="sf-inventory-value">

              <IndianRupee size={22} />

              <div>

                <span>Total Inventory Value</span>

                <h2>
                  {validPrice && validQuantity
                    ? currency(inventoryValue)
                    : "—"}
                </h2>

              </div>

            </div>

          </div>

          <div className="sf-stock-guide">

            <h3>
              <TriangleAlert size={18} />
              Stock Status Guide
            </h3>

            <p>
              <span className="sf-guide-dot green" />
              In Stock: Above threshold
            </p>

            <p>
              <span className="sf-guide-dot orange" />
              Low Stock: Positive quantity at or below threshold
            </p>

            <p>
              <span className="sf-guide-dot red" />
              Out of Stock: Zero quantity
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default EditProduct;
