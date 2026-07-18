import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById, updateProduct } from "../services/api";
import "./EditProduct.css";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    inStock: true,
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await getProductById(id);

        setFormData({
          name: response.data.data.name,
          price: response.data.data.price,
          inStock: response.data.data.inStock,
        });
      } catch (error) {
        console.error(error);
      }
    };

    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await updateProduct(id, formData);

      alert("Product Updated Successfully");

      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">

        <div className="form-header">
          <h1>Edit Product</h1>
          <p>Update your product information.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="field">
            <label>Product Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter product name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label>Price</label>

            <input
              type="number"
              name="price"
              placeholder="Enter product price"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkbox-field">
            <input
              type="checkbox"
              id="stock"
              name="inStock"
              checked={formData.inStock}
              onChange={handleChange}
            />

            <label htmlFor="stock">
              Product is available in stock
            </label>
          </div>

          <button
            className="save-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Product"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default EditProduct;