import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { useProducts } from '../context/ProductContext'
import { useCart } from '../context/CardContext'
import { formatCurrency } from '../utils/formatters'
import Loader from '../components/common/Loader'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { products, loading } = useProducts()
  const { addToCart } = useCart()
  const [currentImg, setCurrentImg] = useState(0)

  if (loading) return <Loader />

  const product = products.find((p) => p.id === Number(id))

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h1>
        <Link to="/products" className="text-[#755757] font-semibold hover:underline">
          Back to products
        </Link>
      </div>
    )
  }

  const discount = product.discountPercentage || 0
  const outOfStock = product.stock === 0

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to products
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
            <img
              src={product.images[currentImg] || product.thumbnail}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 mt-4">
              {product.images.slice(0, 5).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImg(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    currentImg === i ? 'border-[#755757]' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <p className="text-xs font-semibold text-[#6d2929] uppercase tracking-wide mb-2">
              {product.brand}
            </p>
          )}
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.title}</h1>
          <p className="text-sm text-gray-500 capitalize mb-4">{product.category}</p>

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
            {discount > 0 && (
              <span className="text-lg text-gray-400 line-through">
                {formatCurrency(product.price / (1 - discount / 100))}
              </span>
            )}
          </div>

          <p className="text-gray-700 leading-relaxed mb-6">{product.description}</p>

          <p className="text-sm mb-6">
            {product.stock > 10 ? (
              <span className="text-green-600 font-medium">In Stock</span>
            ) : product.stock > 0 ? (
              <span className="text-orange-600 font-medium">Only {product.stock} left</span>
            ) : (
              <span className="text-red-600 font-medium">Out of Stock</span>
            )}
          </p>

          <button
            onClick={() => addToCart(product)}
            disabled={outOfStock}
            className="w-full md:w-auto px-8 py-3 rounded-lg font-semibold text-white bg-linear-to-r from-[#755757] to-[#5a4242] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-5 h-5" />
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}