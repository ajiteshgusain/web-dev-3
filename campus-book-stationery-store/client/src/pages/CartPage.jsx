import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const { refreshCartCount, showToast } = useAuth();
  const navigate = useNavigate();

  const loadCart = async () => {
    try {
      const { data } = await api.get('/cart');
      setCart(data);
    } catch (err) {
      showToast('Failed to load cart', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleUpdateQty = async (productId, newQty) => {
    if (newQty < 1) return;
    try {
      const { data } = await api.put(`/cart/items/${productId}`, { quantity: newQty });
      setCart(data);
      await refreshCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update quantity', 'error');
    }
  };

  const handleRemove = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/items/${productId}`);
      setCart(data);
      await refreshCartCount();
      showToast('Item removed from cart', 'info');
    } catch (err) {
      showToast('Could not remove item', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading your cart..." />;

  const items = cart?.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-800">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Add textbooks or stationery from the catalog to get started.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-2">
            {items.map(({ productId: product, quantity }) => (
              <div
                key={product._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-16 w-20 rounded-lg object-cover bg-slate-100"
                  />
                  <div>
                    <Link
                      to={`/products/${product._id}`}
                      className="font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-slate-600">
                      ${product.price.toFixed(2)} each • {product.stock} in stock
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      onClick={() => handleUpdateQty(product._id, quantity - 1)}
                      disabled={quantity <= 1}
                      className="px-3 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-semibold">{quantity}</span>
                    <button
                      onClick={() => handleUpdateQty(product._id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="px-3 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <span className="w-20 text-right font-bold text-slate-900">
                    ${(product.price * quantity).toFixed(2)}
                  </span>

                  <button
                    onClick={() => handleRemove(product._id)}
                    className="text-sm font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Card */}
          <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Campus Delivery</span>
                <span className="font-medium text-emerald-600">Free</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
