import { useEffect, useState } from "react";
import { getProducts } from "../services/api";
import ProductCard from "./ProductCard";
import "./ProductList.css";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getProducts();
        setProducts(response.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleDelete = (deletedId) => {
    setProducts((prevProducts) =>
      prevProducts.filter((product) => product._id !== deletedId)
    );
  };

  if (loading) {
    return (
      <div className="product-page">
        <div className="empty-state">
          <h2>Loading...</h2>
          <p>Please wait while we fetch your products.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page">
      <div className="page-header">
        <h1>Products</h1>
        <p>Manage your inventory from one place.</p>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <h2>📦</h2>
          <h3>No Products Found</h3>
          <p>Add your first product to get started.</p>
        </div>
      ) : (
        <div className="product-list-grid">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductList;