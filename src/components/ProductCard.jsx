import { Link } from "react-router-dom";
import { deleteProduct } from "../services/api";
import "./ProductCard.css";

function ProductCard({ product }) {
  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(product._id);

      alert("Product Deleted Successfully");

      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Failed to delete product");
    }
  };

  return (
    <div className="product-card">
      <div className="product-image">📦</div>

      <div className="product-info">
        <h2>{product.name}</h2>

        <p className="price">₹ {product.price}</p>

        <p>
          Status :
          <span
            className={
              product.inStock ? "stock in-stock" : "stock out-stock"
            }
          >
            {product.inStock ? " In Stock" : " Out of Stock"}
          </span>
        </p>

        <div className="card-buttons">
          <Link
            to={`/product/${product._id}`}
            className="view-btn"
          >
            👁️ View
          </Link>

          <Link
            to={`/edit-product/${product._id}`}
            className="edit-btn"
          >
            ✏️ Edit
          </Link>

          <button
            className="delete-btn"
            onClick={handleDelete}
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;