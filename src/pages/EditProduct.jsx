import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById, updateProduct } from "../services/api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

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
        console.error("Error fetching product:", error);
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

    try {
      await updateProduct(id, formData);

      alert(" Product Updated Successfully");

      navigate("/");
    } catch (error) {
      console.error("Error updating product:", error);
      alert(" Failed to update product");
    }
  };

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1>✏️ Edit Product</h1>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="field">
          <label>Product Name</label>

          <input
            type="text"
            name="name"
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
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label>
            <input
              type="checkbox"
              name="inStock"
              checked={formData.inStock}
              onChange={handleChange}
            />{" "}
            In Stock
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            💾 Update Product
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditProduct;