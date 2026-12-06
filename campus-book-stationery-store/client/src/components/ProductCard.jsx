import { Link } from 'react-router-dom';

export default function ProductCard({ product, onAddToCart, adding }) {
  const inStock = product.stock > 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/products/${product._id}`} className="block bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-44 w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          {product.categoryId?.name || 'General'}
        </span>

        <Link
          to={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-base font-bold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">
            ${product.price.toFixed(2)}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              inStock
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {inStock ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            to={`/products/${product._id}`}
            className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Details
          </Link>
          <button
            disabled={!inStock || adding}
            onClick={() => onAddToCart(product._id)}
            className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {inStock ? 'Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}
