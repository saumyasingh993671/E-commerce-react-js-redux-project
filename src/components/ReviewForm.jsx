import React, { useEffect, useState } from 'react'

// ReviewForm: allows a user to submit a text review + multiple images (client-side fallback to localStorage)
const MAX_IMAGES = 5
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB

const ReviewForm = ({ productId }) => {
  const [message, setMessage] = useState('')
  const [files, setFiles] = useState([]) // File objects
  const [previews, setPreviews] = useState([]) // data URLs
  const [savedReviews, setSavedReviews] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const storageKey = `reviews_${productId}`

  useEffect(() => {
    // load existing reviews from localStorage
    try {
      const raw = localStorage.getItem(storageKey)
      const parsed = raw ? JSON.parse(raw) : []
      setSavedReviews(parsed)
    } catch (e) {
      console.warn('Failed to read reviews from storage', e)
    }
  }, [productId])

  useEffect(() => {
    // cleanup object URLs when component unmounts or previews change
    return () => {
      previews.forEach((p) => {
        try { URL.revokeObjectURL(p) } catch (e) {}
      })
    }
  }, [previews])

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList)
    if (files.length + arr.length > MAX_IMAGES) {
      alert(`You can upload up to ${MAX_IMAGES} images`)
      return
    }

    const tooLarge = arr.find((f) => f.size > MAX_IMAGE_SIZE)
    if (tooLarge) {
      alert('Each image must be smaller than 5MB')
      return
    }

    // generate previews as object URLs for quick previews, and also read data URLs for storage
    const newPreviews = arr.map((f) => URL.createObjectURL(f))
    setFiles((prev) => prev.concat(arr))
    setPreviews((prev) => prev.concat(newPreviews))
  }

  const removeImage = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => {
      // revoke object url
      try { URL.revokeObjectURL(prev[index]) } catch (e) {}
      return prev.filter((_, i) => i !== index)
    })
  }

  const filesToDataUrls = (fileArray) => {
    const readers = fileArray.map((file) => {
      return new Promise((res, rej) => {
        const fr = new FileReader()
        fr.onload = () => res(fr.result)
        fr.onerror = rej
        fr.readAsDataURL(file)
      })
    })
    return Promise.all(readers)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() && files.length === 0) {
      alert('Please add a message or at least one image for the review.')
      return
    }

    setSubmitting(true)
    // Prepare payload
    try {
      const imagesData = await filesToDataUrls(files)

      // Try to POST to server endpoint if exists
      let posted = false
      try {
        const formData = new FormData()
        formData.append('productId', productId)
        formData.append('message', message)
        files.forEach((f, idx) => formData.append('images', f))

        const res = await fetch('/api/reviews', {
          method: 'POST',
          body: formData,
        })
        if (res.ok) {
          posted = true
        }
      } catch (err) {
        // network/backend not present or failed — fallback to localStorage
        posted = false
      }

      // Always store locally as a fallback so user sees their review
      const newReview = {
        id: Date.now(),
        message: message.trim(),
        images: imagesData, // data URLs so they persist in localStorage
        createdAt: new Date().toISOString(),
        postedToServer: posted,
      }

      const next = [newReview].concat(savedReviews)
      setSavedReviews(next)
      localStorage.setItem(storageKey, JSON.stringify(next))

      // reset form
      setMessage('')
      setFiles([])
      previews.forEach((p) => { try { URL.revokeObjectURL(p) } catch (e) {} })
      setPreviews([])
      alert('Thank you — your review was saved.' + (posted ? ' (sent to server)' : ' (saved locally)'))
    } catch (err) {
      console.error('Failed to save review', err)
      alert('Failed to save review. Check the console for details.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='bg-white shadow-md rounded p-4'>
      <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
        <textarea
          placeholder='Write your feedback or review here...'
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className='border p-2 rounded resize-none'
        />

        <div className='flex items-center gap-3'>
          <label className='cursor-pointer inline-flex items-center gap-2 text-sm text-gray-700'>
            <input
              type='file'
              accept='image/*'
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className='hidden'
            />
            <span className='px-3 py-2 bg-gray-100 rounded border'>Upload images</span>
            <span className='text-xs text-gray-500'>({files.length}/{MAX_IMAGES})</span>
          </label>
          <button
            type='submit'
            disabled={submitting}
            className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-60'
          >
            {submitting ? 'Sending...' : 'Submit Review'}
          </button>
        </div>

        {/* previews */}
        {previews.length > 0 && (
          <div className='grid grid-cols-4 gap-2 mt-2'>
            {previews.map((p, idx) => (
              <div key={idx} className='relative border rounded overflow-hidden'>
                <img src={p} alt={`preview-${idx}`} className='w-full h-24 object-cover' />
                <button
                  type='button'
                  onClick={() => removeImage(idx)}
                  className='absolute top-1 right-1 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm'
                  aria-label='Remove image'
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Saved reviews list */}
      <div className='mt-6'>
        {savedReviews.length === 0 ? (
          <p className='text-sm text-gray-500'>No reviews yet. Be the first to share feedback.</p>
        ) : (
          <div className='flex flex-col gap-4'>
            {savedReviews.map((r) => (
              <div key={r.id} className='border rounded p-3'>
                <div className='flex items-center justify-between text-xs text-gray-500'>
                  <div>Posted: {new Date(r.createdAt).toLocaleString()}</div>
                  <div>{r.postedToServer ? 'Sent' : 'Saved locally'}</div>
                </div>
                {r.message && <p className='mt-2 text-gray-800'>{r.message}</p>}
                {r.images && r.images.length > 0 && (
                  <div className='grid grid-cols-4 gap-2 mt-2'>
                    {r.images.map((src, i) => (
                      <img key={i} src={src} alt={`rev-${r.id}-${i}`} className='w-full h-24 object-cover rounded' />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ReviewForm
