import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCategory } from '../redux/categorySlice'

// Friendly display names for slugs
const SLUG_TITLES = {
  electronics: 'Electronics',
  fashion: 'Fashion',
  home: 'Home & Kitchen',
  sports: 'Sports',
  'mens-clothing': "Men's Clothing",
  'mens-shoes': "Men's Shoes",
  'womens-clothing': "Women's Clothing",
  'womens-shoes': "Women's Shoes",
}

const mapRemoteToProduct = (raw, source = 'dummyjson') => {
  // source-aware mapping
  if (!raw) return null
  if (source === 'fakestore') {
    return {
      id: raw.id,
      image: raw.image || '',
      name: raw.title || raw.name || `Product ${raw.id}`,
      price: raw.price ?? 0,
      raw,
    }
  }

  // default dummyjson-like
  return {
    id: raw.id,
    image: (raw.images && raw.images.length > 0) ? raw.images[0] : raw.thumbnail || raw.image || '',
    name: raw.title || raw.name || raw.description || `Product ${raw.id}`,
    price: raw.price ?? 0,
    raw,
  }
}

const CategoryPage = () => {
  const { slug } = useParams()
  const [localLimit, setLocalLimit] = useState(6)
  const dispatch = useDispatch()
  const categoryState = useSelector((state) => state.category.bySlug[slug]) || { loading: false, error: null, products: [], usedFallback: false }
  const { loading, error, products, usedFallback } = categoryState

  useEffect(() => {
    if (!slug) return
    // dispatch fetchCategory only if not already present
    if (!categoryState || (!categoryState.loading && (!categoryState.products || categoryState.products.length === 0))) {
      dispatch(fetchCategory(slug))
    }
  }, [slug, dispatch])

  const title = SLUG_TITLES[slug] || (slug && slug.charAt(0).toUpperCase() + slug.slice(1)) || slug

  return (
    <div className='container mx-auto px-4 md:px-16 lg:px-24 py-8'>
      <h2 className='text-2xl font-bold mb-4'>{title}</h2>

      {/* brief summary: showing X of Y */}
      {(products && products.length > 0) && (
        <p className='text-sm text-gray-600 mb-3'>Showing {Math.min(products.length, localLimit)} of {products.length} products</p>
      )}

      {usedFallback && (
        <div className='mb-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3'>
          Showing demo products due to no internet connection.
        </div>
      )}

      {loading ? (
        <div>Loading products...</div>
      ) : error ? (
        <div className='text-red-600'>{error}</div>
      ) : (
        <>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6'>
            {(products || []).slice(0, localLimit).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {/* no Load more: showing only the initial set of products */}
        </>
      )}
    </div>
  )
}

export default CategoryPage
