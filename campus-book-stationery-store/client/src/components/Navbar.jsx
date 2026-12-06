import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-700">
          <span>📚</span>
          <span>CampusBook & Stationery</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-indigo-600">
            Home
          </Link>
          <Link to="/products" className="hover:text-indigo-600">
            Catalog
          </Link>

          {user ? (
            <>
              <Link to="/cart" className="relative hover:text-indigo-600">
                Cart
                {cartCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to="/orders" className="hover:text-indigo-600">
                My Orders
              </Link>
              <Link to="/dashboard" className="hover:text-indigo-600">
                Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="rounded bg-amber-100 px-2.5 py-1 text-amber-800 hover:bg-amber-200"
                >
                  Admin Panel
                </Link>
              )}
              <Link to="/profile" className="hover:text-indigo-600">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1 text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-indigo-600 px-3.5 py-1.5 text-white hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
