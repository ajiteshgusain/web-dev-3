import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load order'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading order details..." />;

  if (error || !order) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-700">{error}</p>
        <Link to="/orders" className="mt-3 inline-block text-sm text-indigo-600 underline">
          &larr; Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/orders" className="text-sm font-medium text-indigo-600 hover:underline">
        &larr; Back to My Orders
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Order #{order._id.slice(-6).toUpperCase()}
            </h1>
            <p className="text-xs text-slate-500">
              Full ID: {order._id} • Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="my-6">
          <h2 className="text-sm font-semibold text-slate-700">Order Status</h2>
          {order.orderStatus === 'Cancelled' ? (
            <div className="mt-2 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
              This order was Cancelled.
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {STATUS_STEPS.map((step, idx) => {
                const active = idx <= currentStepIndex;
                return (
                  <div
                    key={step}
                    className={`rounded-lg border p-2.5 text-center text-xs font-semibold ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {step}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delivery Info */}
        <div className="rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-800">Delivery Address:</p>
          <p className="mt-1 text-slate-600">{order.shippingAddress}</p>
        </div>

        {/* Itemized Snapshot */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-700">Purchased Items</h2>
          <div className="mt-2 divide-y divide-slate-100 border-t border-slate-100">
            {order.itemsSnapshot.map((item, idx) => (
              <div key={idx} className="flex justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    ${item.price.toFixed(2)} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-base font-bold">
            <span>Total Amount</span>
            <span className="text-indigo-600">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
