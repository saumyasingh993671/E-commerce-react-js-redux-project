import React, { useState } from 'react'
import { FaStar } from 'react-icons/fa'
import { addToCart } from '../redux/cartSlice'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import RatingToast from './RatingToast'


const ProductCard = ({product}) => {
  const dispatch = useDispatch()
  const [isRatingOpen, setIsRatingOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  // compute average rating: prefer local ratings saved in localStorage, fallback to product.raw.rating or undefined
  let displayRating = null
  try {
    const key = `ratings_${product.id}`
    const raw = localStorage.getItem(key)
    const arr = raw ? JSON.parse(raw) : []
    if (arr && arr.length > 0) {
      const avg = arr.reduce((s, it) => s + (it.stars || 0), 0) / arr.length
      displayRating = Math.round(avg * 10) / 10
    } else if (product.raw && product.raw.rating) {
      displayRating = product.raw.rating
    }
  } catch (e) {
    displayRating = product.raw && product.raw.rating
  }
  const handleAddToCart =(e,product)=>{
    e.stopPropagation()
    e.preventDefault()
    dispatch(addToCart(product))
    alert("Product Added Succesdully!")
  }
  return (
    <>
    <Link 
      to={`/product/${product.id}`} 
      state={{ product: {...product} }} 
      className="block"
    >
      <div className='bg-white p-4 shadow-lg rounded relative transform transition-transform duration-300 hover:scale-105'>
        {/* rating quick-action button */}
        <button 
          aria-label='Rate product' 
          onClick={(e) => { 
            e.preventDefault(); 
            e.stopPropagation(); 
            setIsRatingOpen(true);
          }} 
          className='absolute top-2 right-2 bg-white rounded-full p-1 shadow hover:shadow-md z-10'
        >
          <FaStar className='text-yellow-500 w-4 h-4' />
        </button>
        <img src={product.image} alt={product.name} className='w-full h-48 object-contain mb-4' />
        <h3 className='text-lg font-semibold'>{product.name}</h3>
        <p className='text-gray-500'>${product.price}</p>
        <div className='flex items-center mt-2'>
            {displayRating ? (
              <>
                {Array.from({ length: Math.floor(displayRating) }).map((_, i) => (
                  <FaStar key={i} className='text-yellow-500 mr-1' />
                ))}
                <span className='text-sm text-gray-600 ml-1'>({displayRating})</span>
              </>
            ) : (
              <>
                <FaStar className='text-yellow-500'/>
                <FaStar className='text-yellow-500'/>
                <FaStar className='text-yellow-500'/>
                <FaStar className='text-yellow-500'/>
              </>
            )}
        </div>
        <div className='absolute bottom-4 right-2 flex items-center justify-center bg-red-500 group text-white text-sm rounded-full overflow-hidden w-8 h-8 hover:w-32 hover:bg-red-700 transition-all duration-300 cursor-pointer' onClick={(e)=> handleAddToCart(e,product)}>
            <span className='text-xl group-hover:hidden'>+</span>
            <span className='hidden group-hover:block whitespace-nowrap px-2'>Add to cart</span>
        </div>
    </div>
    </Link>
    <RatingToast isOpen={isRatingOpen} onClose={()=> setIsRatingOpen(false)} productId={product.id} onSubmit={(entry)=>{ setRefreshKey(k=>k+1); setIsRatingOpen(false)}} />
    </>
  )
}

export default ProductCard