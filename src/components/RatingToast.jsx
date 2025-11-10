import React, { useEffect, useState } from 'react'
import { FaStar } from 'react-icons/fa'

const RatingToast = ({ isOpen, onClose, productId, onSubmit, initialRating = null }) => {
  const [stars, setStars] = useState(initialRating?.stars || 0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState(initialRating?.comment || '')

  useEffect(() => {
    if (!isOpen) {
      setStars(initialRating?.stars || 0)
      setHover(0)
      setComment(initialRating?.comment || '')
    }
  }, [isOpen, initialRating])

  if (!isOpen) return null

  const handleSubmit = () => {
    if (!stars) {
      alert('Please select a rating')
      return
    }

    try {
      // Check if user already rated
      const userRatingsKey = 'user_product_ratings'
      const userRatings = JSON.parse(localStorage.getItem(userRatingsKey) || '{}')
      
      if (userRatings[productId]) {
        alert('You have already rated this product')
        onClose()
        return
      }

      const key = `ratings_${productId}`
      const raw = localStorage.getItem(key)
      const arr = raw ? JSON.parse(raw) : []
      // If editing, remove the old rating
      if (initialRating) {
        const idx = arr.findIndex(r => r.id === initialRating.id)
        if (idx !== -1) arr.splice(idx, 1)
      }

      const entry = { 
        id: initialRating?.id || Date.now(), 
        stars, 
        comment: comment.trim(), 
        createdAt: initialRating?.createdAt || new Date().toISOString(),
        updatedAt: initialRating ? new Date().toISOString() : null,
        userId: 'anonymous'  // In a real app, this would be the actual user ID
      }
      arr.unshift(entry)
      localStorage.setItem(key, JSON.stringify(arr))
      
      // Mark this product as rated by this user
      userRatings[productId] = true
      localStorage.setItem(userRatingsKey, JSON.stringify(userRatings))
      
      if (onSubmit) onSubmit(entry)
      onClose()
    } catch (e) {
      console.error('Failed to save rating', e)
      alert('Failed to save rating')
    }
  }

  return (
    <div className='fixed right-6 bottom-6 z-50 w-80 bg-white rounded-lg shadow-lg p-4'>
      <div className='flex justify-between items-center mb-2'>
        <h4 className='text-lg font-semibold'>Rate this product</h4>
        <button onClick={onClose} className='text-gray-600'>&times;</button>
      </div>
      <div className='flex items-center mb-3'>
        {Array.from({ length: 5 }).map((_, i) => {
          const val = i + 1
          return (
            <button key={i} type='button' onClick={() => setStars(val)} onMouseEnter={() => setHover(val)} onMouseLeave={() => setHover(0)} className='p-1'>
              <FaStar className={(val <= (hover || stars) ? 'text-yellow-400' : 'text-gray-300') + ' w-5 h-5'} />
            </button>
          )
        })}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder='Optional comment' className='w-full border p-2 rounded mb-3 resize-none' rows={3} />
      <div className='flex justify-end gap-2'>
        <button onClick={onClose} className='px-3 py-1 rounded border'>Cancel</button>
        <button onClick={handleSubmit} className='px-3 py-1 bg-blue-600 text-white rounded'>Submit</button>
      </div>
    </div>
  )
}

export default RatingToast
