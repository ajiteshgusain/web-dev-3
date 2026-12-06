import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage() {
  const { user, cartCount } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h1>
          <p className="text-sm text-slate-600">
            Role: <span className="font-semibold capitalize">{user.role}</span> • {user.email}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/products"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Shop Catalog
          </Link>
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Open Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Items in Cart</p>
          <p className="mt-1 text-3xl font-bold text-indigo-600">{cartCount}</p>
          <Link to="/cart" className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline">
            Go to Cart &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Orders Placed</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{orders.length}</p>
          <Link to="/orders" className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline">
            View Order History &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Default Delivery Address</p>
          <p className="mt-1 line-clamp-2 text-sm font-medium text-slate-800">
            {user.address || 'No address saved yet'}
          </p>
          <Link to="/profile" className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline">
            Edit Profile &rarr;
          </Link>
        </div>
      </div>

      {/* Recent Orders Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link to="/orders" className="text-sm font-semibold text-indigo-600 hover:underline">
            All Orders
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">You haven't placed any orders yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {orders.slice(0, 3).map((order) => (
              <div key={order._id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()} • {order.itemsSnapshot.length} item(s)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {order.orderStatus}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                  <Link
                    to={`/orders/${order._id}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
