import { ArrowRight, Sparkles } from "lucide-react"
import { memo } from "react"
import type { FC } from "react"
import { Link } from "react-router-dom"
import { useProducts } from "../context/ProductContext"
import { formatCurrency } from "../utils/formatters"

const NewArrivals: FC = memo(() => {
  const { products, loading } = useProducts()

  // Newest 4 = the 4 highest ids
  const newest = [...products].sort((a, b) => b.id - a.id).slice(0, 4)

  if (loading || newest.length === 0) return null

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={13} className="text-[#755757]" />
              <span className="text-[11px] font-semibold text-[#755757] uppercase tracking-widest">
                Just Dropped
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">New Arrivals</h2>
            <p className="text-gray-500 text-sm mt-1">Discover our latest collection</p>
          </div>
          <Link
            to="/products"
            className="group flex items-center gap-1.5 text-sm font-medium text-[#755757] hover:text-[#5a4242] transition-colors shrink-0"
          >
            View all
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform duration-200" />
          </Link>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {newest.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-300 block"
            >
              <div className="relative overflow-hidden aspect-square bg-gray-50">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                  New
                </span>
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-1 mb-1">
                  {product.title}
                </h3>
                <p className="text-sm font-bold text-gray-900 mb-2">
                  {formatCurrency(product.price)}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#755757] group-hover:gap-1.5 transition-all duration-200">
                  View product
                  <ArrowRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
})

NewArrivals.displayName = "NewArrivals"
export default NewArrivals