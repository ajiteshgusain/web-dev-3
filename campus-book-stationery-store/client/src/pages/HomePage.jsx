import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, refreshCartCount, showToast } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);
        setFeatured(prodRes.data.slice(0, 4));
        setCategories(catRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleAddToCart = async (productId) => {
    if (!user) {
      showToast('Please login first to add items to your cart', 'info');
      navigate('/login');
      return;
    }
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      await refreshCartCount();
      showToast('Added item to cart!');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to add to cart', 'error');
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-indigo-700 px-6 py-12 text-white shadow-md sm:px-12">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Official Campus Bookstore
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Textbooks, Lab Gear & Stationery Delivered to Your Hostel
          </h1>
          <p className="mt-3 text-base text-indigo-100">
            Browse verified semester textbooks, spiral notebooks, scientific calculators,
            and writing supplies at student-friendly prices.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 shadow hover:bg-indigo-50"
            >
              Browse All Products
            </Link>
            {!user && (
              <Link
                to="/login"
                className="rounded-lg border border-indigo-400 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
              >
                Student / Admin Login
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Quick Category Pills */}
      {categories.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900">Shop by Category</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-indigo-500 hover:text-indigo-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Featured Campus Supplies</h2>
          <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
            View Full Catalog &rarr;
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading featured products..." />
        ) : featured.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No products available yet. Ask an Admin to add items or run the seed script.
          </div>
        ) : (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
