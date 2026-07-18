import { Link } from "react-router-dom";
import { Eye, Pencil, Trash2, Package } from "lucide-react";
import { deleteProduct } from "../services/api";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import "./ProductCard.css";

function ProductCard({ product, onDelete }) {
  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Delete Product?",
      text: `Are you sure you want to delete "${product.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteProduct(product._id);

      onDelete(product._id);

      toast.success("Product deleted successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="product-card">
      <div className="product-image">
        <Package size={48} />
      </div>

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
            <Eye size={18} />
            View
          </Link>

          <Link
            to={`/edit-product/${product._id}`}
            className="edit-btn"
          >
            <Pencil size={18} />
            Edit
          </Link>

          <button
            className="delete-btn"
            onClick={handleDelete}
          >
            <Trash2 size={18} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;