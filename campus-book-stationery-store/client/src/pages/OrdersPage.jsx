import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading your orders..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
      <p className="text-sm text-slate-600">Track the fulfillment status of your campus orders.</p>

      {orders.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-semibold text-slate-800">No orders found</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                    {order.orderStatus}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    {order.paymentStatus}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Placed on {new Date(order.createdAt).toLocaleString()} •{' '}
                  {order.itemsSnapshot.length} item(s)
                </p>
              </div>

              <div className="flex items-center gap-5">
                <span className="text-lg font-bold text-slate-900">
                  ${order.totalAmount.toFixed(2)}
                </span>
                <Link
                  to={`/orders/${order._id}`}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Receipt
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
