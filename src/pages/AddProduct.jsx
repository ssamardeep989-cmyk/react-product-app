import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../services/api";
import "./AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    inStock: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createProduct(formData);

      alert("Product Added Successfully");

      navigate("/");
    } catch (error) {
      console.error(error);
      alert(" Failed to add product");
    }
  };

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1>Add Product</h1>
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
            />

            {" "}In Stock
          </label>
        </div>

        <button className="btn btn-primary" type="submit">
          Save Product
        </button>
      </form>
    </div>
  );
}

export default AddProduct;