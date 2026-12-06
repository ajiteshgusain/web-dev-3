import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CheckoutPage() {
  const { user, refreshCartCount, showToast } = useAuth();
  const [cart, setCart] = useState(null);
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('Campus Wallet (Simulated)');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/cart')
      .then((res) => setCart(res.data))
      .catch(() => setError('Failed to load cart'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Preparing checkout..." />;

  const items = cart?.items || [];
  const totalAmount = items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-700">Your cart is empty. Add items before checking out.</p>
        <Link to="/products" className="mt-4 inline-block text-indigo-600 underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!shippingAddress.trim()) {
      setError('Please enter your hostel or campus delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const { data: order } = await api.post('/orders/checkout', { shippingAddress });
      await refreshCartCount();
      showToast('Mock payment successful! Order placed.');
      navigate(`/orders/${order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-8 md:grid-cols-5">
        <form
          onSubmit={handlePlaceOrder}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-3"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">1. Campus Delivery Address</h2>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Hostel / Department / Room Number *
            </label>
            <textarea
              rows={3}
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="e.g., Oakwood Hostel, Block B, Room 214"
              className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h2 className="text-lg font-bold text-slate-900">
              2. Simulated Payment (Demo Only)
            </h2>
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <strong>Note:</strong> This is a simulated academic checkout. No real credit card
              or financial details are collected.
            </div>

            <div className="mt-3 space-y-2">
              {[
                'Campus Wallet (Simulated)',
                'UPI / QR Mock Pay',
                'Cash on Hostel Delivery (Mock Paid)',
              ].map((method) => (
                <label
                  key={method}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-emerald-300"
          >
            {submitting
              ? 'Processing Mock Payment...'
              : `Confirm & Mock Pay $${totalAmount.toFixed(2)}`}
          </button>
        </form>

        {/* Review Items */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Items ({items.length})</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {items.map(({ productId: product, quantity }) => (
              <div key={product._id} className="flex justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{product.name}</p>
                  <p className="text-xs text-slate-500">Qty: {quantity}</p>
                </div>
                <span className="font-semibold text-slate-900">
                  ${(product.price * quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-base font-bold">
            <span>Total Paid</span>
            <span className="text-indigo-600">${totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
