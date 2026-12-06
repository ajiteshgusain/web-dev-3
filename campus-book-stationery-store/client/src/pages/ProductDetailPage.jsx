import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, refreshCartCount, showToast } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      showToast('Please login to add items to your cart', 'info');
      navigate('/login');
      return;
    }
    try {
      await api.post('/cart/items', { productId: product._id, quantity });
      await refreshCartCount();
      showToast(`Added ${quantity} item(s) to cart!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add item', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error || !product) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-700">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-4 inline-block text-sm text-indigo-600 underline">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div>
      <Link to="/products" className="text-sm font-medium text-indigo-600 hover:underline">
        &larr; Back to Products
      </Link>

      <div className="mt-4 grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-80 w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {product.categoryId?.name || 'General'}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-2 text-2xl font-extrabold text-indigo-600">
              ${product.price.toFixed(2)}
            </p>

            <div className="mt-3">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  inStock
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>

            <p className="mt-5 leading-relaxed text-slate-600">{product.description}</p>
          </div>

          {inStock && (
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2">
                <label htmlFor="qty" className="text-sm font-medium text-slate-700">
                  Qty:
                </label>
                <input
                  id="qty"
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.min(product.stock, Math.max(1, Number(e.target.value))))
                  }
                  className="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
