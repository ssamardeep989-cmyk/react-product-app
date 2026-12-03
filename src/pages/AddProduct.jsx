
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createProduct } from "../services/api";
import toast from "react-hot-toast";

import {
  PackagePlus,
  ArrowLeft,
  Save,
  Package,
  IndianRupee,
  Boxes,
  TriangleAlert,
  CheckCircle,
  XCircle
} from "lucide-react";

import "./AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    quantity: "",
    lowStockThreshold: "5"
  });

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

  const validThreshold =
    formData.lowStockThreshold.trim() !== "" &&
    Number.isSafeInteger(threshold) &&
    threshold >= 0;

  const validPrice =
    formData.price.trim() !== "" &&
    Number.isFinite(price) &&
    price >= 0;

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
      await createProduct({
        name: formData.name.trim(),
        price,
        quantity,
        lowStockThreshold: threshold
      });

      toast.success("Product added successfully");

      navigate("/products");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to add product"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sf-add-page">

      <Link to="/products" className="sf-back-link">
        <ArrowLeft size={17} />
        Back to Products
      </Link>

      <div className="sf-add-heading">
        <div className="sf-add-heading-icon">
          <PackagePlus size={28} />
        </div>

        <div>
          <h1>Add New Product</h1>
          <p>
            Create and manage your inventory with ease.
          </p>
        </div>
      </div>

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

            <p>Enter the basic details of your product.</p>
          </div>

          <div className="sf-add-field">
            <label htmlFor="product-name">
              Product Name *
            </label>

            <input
              id="product-name"
              type="text"
              name="name"
              placeholder="e.g. Apple MacBook Air"
              value={formData.name}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="sf-add-field">
            <label htmlFor="product-price">
              Unit Price (₹) *
            </label>

            <input
              id="product-price"
              type="number"
              name="price"
              min="0"
              step="0.01"
              placeholder="Enter price per unit"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="sf-add-divider" />

          <div className="sf-add-section">
            <h2>
              <Boxes size={20} />
              Inventory Information
            </h2>

            <p>
              Configure available stock and alert limits.
            </p>
          </div>

          <div className="sf-add-fields-grid">

            <div className="sf-add-field">
              <label htmlFor="product-quantity">
                Available Quantity *
              </label>

              <input
                id="product-quantity"
                type="number"
                name="quantity"
                min="0"
                step="1"
                max={Number.MAX_SAFE_INTEGER}
                placeholder="Enter quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
              />

              <small>
                Number of units currently available.
              </small>
            </div>

            <div className="sf-add-field">
              <label htmlFor="product-threshold">
                Low Stock Threshold *
              </label>

              <input
                id="product-threshold"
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
                Trigger an alert at or below this quantity.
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
              className="sf-submit-btn"
              type="submit"
              disabled={loading}
            >
              <Save size={18} />

              {loading
                ? "Saving Product..."
                : "Save Product"}
            </button>

          </div>

        </form>

        <div className="sf-add-preview">

          <div className="sf-add-card">
            <h2>Product Summary</h2>

            <p className="sf-preview-description">
              Live preview of your inventory details.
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

export default AddProduct;
