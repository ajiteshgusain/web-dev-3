import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [loading, setLoading] = useState(true);

  const { user, refreshCartCount, showToast } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (selectedCategory) params.category = selectedCategory;

        const { data } = await api.get('/products', { params });
        setProducts(data);
      } catch (err) {
        showToast('Failed to load products', 'error');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = {};
    if (search.trim()) next.search = search.trim();
    if (catId) next.category = catId;
    setSearchParams(next);
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      showToast('Please login first to add items to cart', 'info');
      navigate('/login');
      return;
    }
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      await refreshCartCount();
      showToast('Item added to cart!');
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not add item', 'error');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Campus Store Catalog</h1>
        <p className="text-sm text-slate-600">
          Search textbooks, notebooks, pens, and lab equipment.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-8 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by book title, pen, calculator..."
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <select
          value={selectedCategory}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:w-64"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        {(search || selectedCategory) && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
              setSearchParams({});
            }}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <LoadingSpinner message="Searching catalog..." />
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h3 className="text-lg font-semibold text-slate-800">No matching items found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search term or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
