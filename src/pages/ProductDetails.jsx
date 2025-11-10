import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { addToCart } from '../redux/cartSlice';
import { setSingleProduct } from '../redux/productSlice';
import { FaCarSide, FaEdit, FaQuestion, FaStar, FaTrash } from "react-icons/fa";
import { productDetailsMap } from "../components/productDetailMap";
import ChatBotModal from '../components/ChatBotModal';
import ReviewForm from '../components/ReviewForm';
import RatingToast from '../components/RatingToast';
import RatingStats from '../components/RatingStats';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const products = useSelector((state) => state.product.products);
  const categoryBySlug = useSelector((state) => state.category?.bySlug || {});
  const dispatch = useDispatch();
  const location = useLocation();
  const [product, setProduct] = useState(location.state?.product || null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [ratings, setRatings] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [editingRating, setEditingRating] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Memoize the category cache search
  const findInCategoryCache = useCallback(() => {
    const entries = Object.values(categoryBySlug || {});
    for (const entry of entries) {
      if (entry?.products) {
        const found = entry.products.find((p) => Number(p.id) === parseInt(id));
        if (found) return found;
      }
    }
    return null;
  }, [categoryBySlug, id]);

  // Initialize product from location state or fetch it
  useEffect(() => {
    let mounted = true;

    const fetchProduct = async () => {
      setIsLoading(true);
      setNotFound(false);
      
      // Use location state if available
      if (location.state?.product) {
        setProduct(location.state.product);
        setIsLoading(false);
        return;
      }

      // Try redux store first
      if (products?.length > 0) {
        const reduxProduct = products.find((p) => Number(p.id) === parseInt(id));
        if (reduxProduct) {
          setProduct(reduxProduct);
          setIsLoading(false);
          return;
        }
      }

      // Try category cache next
      const cached = findInCategoryCache();
      if (cached) {
        setProduct(cached);
        setIsLoading(false);
        return;
      }

      // Fallback to API fetch
      try {
        const res = await fetch(`https://dummyjson.com/products/${id}`);
        if (!res.ok) throw new Error('Product not found');
        
        const data = await res.json();
        const mapped = {
          id: data.id,
          image: (data.images?.[0]) || data.thumbnail || '',
          name: data.title || data.name || `Product ${data.id}`,
          price: data.price ?? 0,
          raw: data,
        };

        if (mounted) {
          setProduct(mapped);
          dispatch(setSingleProduct(mapped));
        }
      } catch (err) {
        console.error('Failed to fetch product:', err);
        if (mounted) setNotFound(true);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchProduct();

    return () => { mounted = false; };
  }, [id, products, categoryBySlug, dispatch, location.state, findInCategoryCache]);

  useEffect(() => {
    // load saved ratings and check if user has rated
    if (!product) return;
    try {
      const key = `ratings_${product.id}`;
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      setRatings(arr);

      // Check if user has already rated this product
      const userRatingsKey = 'user_product_ratings';
      const userRatings = JSON.parse(localStorage.getItem(userRatingsKey) || '{}');
      setHasUserRated(!!userRatings[product.id]);
    } catch (e) {
      setRatings([]);
      setHasUserRated(false);
    }
  }, [product]);

  // Loading state
  if (isLoading) {
    return (
      <div className='container mx-auto p-8 flex justify-center items-center'>
        <div className='animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900'></div>
      </div>
    );
  }

  // Error state
  if (!product && notFound) {
    return (
      <div className='container mx-auto p-8'>
        <div className='text-center'>
          <p className='text-lg text-red-600 mb-4'>Product not found or network unavailable.</p>
          <div className='flex items-center justify-center gap-3'>
            <button 
              className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
              onClick={() => setRetryCount((c) => c + 1)}
            >
              Retry
            </button>
            <a href='/' className='px-4 py-2 bg-gray-100 rounded hover:bg-gray-200'>
              Back to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  // No product state (shouldn't happen with isLoading check, but just in case)
  if (!product) {
    return null;
  }

  // get extra details by ID
  const extraDetails = productDetailsMap[product.id] || {};

  const handleNewRating = (entry) => {
    setRatings((s) => [entry, ...s]);
  };

  const handleRemoveRating = (ratingId) => {
    try {
      // Remove from state
      setRatings((current) => {
        const updated = current.filter(r => r.id !== ratingId);
        // Update localStorage
        const key = `ratings_${product.id}`;
        localStorage.setItem(key, JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.error('Failed to remove rating', e);
    }
  };

  const computeDisplayRating = () => {
    if (ratings && ratings.length > 0) {
      const avg = ratings.reduce((sum, r) => sum + (r.stars || 0), 0) / ratings.length;
      return Math.round(avg * 10) / 10;
    }
    // fallback to provided data
    return (extraDetails.rating) || (product.raw && product.raw.rating) || null;
  };

  const displayRating = computeDisplayRating();

  return (
    <div className='container mx-auto py-8 px-4 md:px-16 lg:px-24'>
      <div className='flex flex-col md:flex-row gap-x-16'>

        {/* Product Image */}
        <div className='md:w-1/2 py-4 shadow-md md:px-8 h-96 flex justify-center items-center'>
          <img src={product.image} alt={product.name} className='h-full object-contain' />
        </div>

        {/* Product Information */}
        <div className='md:w-1/2 p-4 shadow-md md:p-16 flex flex-col gap-y-3'>
          <h2 className='text-3xl font-semibold text-gray-800'>{product.name}</h2>
          <p className='text-xl font-semibold text-gray-800'>${product.price}</p>

          {/* Rating */}
          {displayRating ? (
            <div className="flex items-center">
              {Array.from({ length: Math.floor(displayRating) }).map((_, idx) => (
                <FaStar key={idx} className="text-yellow-500 mr-1" />
              ))}
              <span className="text-gray-600 text-sm">({displayRating || '0.0'})</span>
            </div>
          ) : null}

          {/* Brand + Category */}
          {extraDetails.brand && <p className="text-sm text-gray-600">Brand: {extraDetails.brand}</p>}
          {extraDetails.category && <p className="text-sm text-gray-600">Category: {extraDetails.category}</p>}

          {/* Stock */}
          <p className="text-sm">
            {extraDetails.stock > 0 ? "✅ In Stock" : "❌ Out of Stock"}
          </p>

          {/* Quantity & Add to Cart */}
          <div className='flex items-center gap-x-2 mt-4'>
            <input type="number" id="quantity" value={quantity} onChange={(e)=> setQuantity(Math.max(1, Number(e.target.value || 1)))} min="1" className='border p-1 w-16' />
            <button className='bg-red-600 text-white py-1.5 px-4 hover:bg-red-800' onClick={()=>{
              // dispatch add to cart with quantity
              if (product) {
                try {
                  dispatch(addToCart({ id: product.id, name: product.name, price: product.price, image: product.image, quantity }))
                } catch(e){}
                alert('Product added to cart')
              }
            }}>Add to Cart</button>
          </div>

          {/* Extra Options */}
          <div className='flex flex-col gap-y-2 mt-4'>
            <p className='flex items-center'>
              <FaCarSide className='mr-2' />
              Delivery & Return
            </p>
            <button
              className="flex items-center text-blue-600 underline"
              onClick={() => setIsChatOpen(true)} // ✅ open chatbot
            >
              <FaQuestion className='mr-2' /> Ask a Question
            </button>
          </div>

          {/* Chatbot Modal */}
          <ChatBotModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        </div>
      </div>

      {/* Product Description */}
      <div className='mt-8'>
        <h3 className='text-xl font-bold mb-2'>Product Description</h3>
        <p>{extraDetails.description || "No description available."}</p>
      </div>

      {/* Reviews / Feedback */}
      <div className='mt-8'>
        <div className='flex flex-col space-y-4'>
          <div className='flex items-center justify-between'>
            <h3 className='text-xl font-bold'>Customer Reviews</h3>
            <div className='flex items-center gap-2'>
              {!hasUserRated && (
                <button className='px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700' 
                  onClick={() => setIsRatingOpen(true)}>
                  Rate this product
                </button>
              )}
              <button 
                className='px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200'
                onClick={() => {
                  if (window.confirm('Clear all your ratings for this product?')) {
                    localStorage.setItem(`ratings_${product.id}`, '[]')
                    localStorage.removeItem(`user_product_ratings`)
                    setRatings([])
                    setHasUserRated(false)
                  }
                }}
              >
                Clear my ratings
              </button>
            </div>
          </div>

          {/* Rating Statistics */}
          <RatingStats ratings={ratings} />

          {/* Ratings section with grid layout */}
          {ratings && ratings.length > 0 ? (
            <div className='mb-4 max-h-[400px] overflow-y-auto border rounded-lg'>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4'>
                {ratings.map((r) => (
                  <div key={r.id} className='bg-gray-50 rounded-lg p-3 relative group'>
                    {/* Action buttons */}
                    <div className='absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2'>
                      <button
                        onClick={() => {
                          setEditingRating(r)
                          setIsRatingOpen(true)
                        }}
                        className='text-blue-500 hover:text-blue-700'
                        aria-label="Edit rating"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleRemoveRating(r.id)}
                        className='text-red-500 hover:text-red-700'
                        aria-label="Remove rating"
                      >
                        <FaTrash />
                      </button>
                    </div>

                    {/* Rating content */}
                    <div className='flex items-center justify-between mb-2'>
                      <div className='flex items-center gap-1'>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar 
                            key={i} 
                            className={`w-4 h-4 transition-colors duration-300 ${
                              i < r.stars ? 'text-yellow-400' : 'text-gray-300'
                            }`} 
                          />
                        ))}
                      </div>
                      <div className='text-xs text-gray-500'>
                        {new Date(r.createdAt).toLocaleDateString()}
                        {r.updatedAt && 
                          <span className='ml-1'>(edited)</span>
                        }
                      </div>
                    </div>

                    {/* Comment */}
                    {r.comment ? (
                      <p className='text-sm line-clamp-3 text-gray-700'>{r.comment}</p>
                    ) : (
                      <p className='text-xs text-gray-400 italic'>No comment</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className='text-sm text-gray-500 mb-4'>No ratings yet — be the first to rate!</p>
          )}

          {/* Review Form */}
          <ReviewForm productId={product.id} />
          
          {/* Rating Toast */}
          <RatingToast 
            isOpen={isRatingOpen} 
            onClose={() => setIsRatingOpen(false)} 
            productId={product.id} 
            onSubmit={handleNewRating}
            initialRating={editingRating}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
