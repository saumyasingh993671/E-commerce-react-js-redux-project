import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import ProductCard from '../components/ProductCard'


const Shop = () => {
    const productsState = useSelector(state=> state.product)
    const products = productsState.products || []
  const INITIAL_VISIBLE = 12
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE)
  const [loadingMore, setLoadingMore] = useState(false)
  const loaderRef = useRef(null)
  const lastScrollY = useRef(typeof window !== 'undefined' ? window.scrollY : 0)
  const lastUpTrigger = useRef(0)

    useEffect(()=>{
      if (!loaderRef.current) return
      const obs = new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
          if (entry.isIntersecting && products.length > visibleCount) {
            setLoadingMore(true)
            // simulate short load then increase
            setTimeout(()=>{
              setVisibleCount((v)=> Math.min(products.length, v+12))
              setLoadingMore(false)
            }, 500)
          }
        })
      }, { root: null, rootMargin: '300px', threshold: 0.1 })

      obs.observe(loaderRef.current)
      return ()=> obs.disconnect()
    }, [loaderRef, products.length, visibleCount])

    // remove items when user scrolls up: if user scrolls upward by a threshold,
    // decrease visibleCount by 10 (but not below INITIAL_VISIBLE). Throttle triggers.
    useEffect(() => {
      const onScroll = () => {
        const y = window.scrollY
        const prev = lastScrollY.current || 0
        const now = Date.now()

        // detect significant upward scroll (delta > 60px)
        if (y + 0 < prev - 60) {
          // throttle: allow once per 600ms
          if (now - lastUpTrigger.current > 600) {
            lastUpTrigger.current = now
            setVisibleCount((v) => Math.max(INITIAL_VISIBLE, v - 10))
          }
        }

        lastScrollY.current = y
      }

      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }, [])

  return (
        <div className='mx-auto py-12 px-4 md:px-16 lg:px-24'>
          <h2 className='text-2xl font-bold mb-6 text-center'>Shop</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 cursor-pointer'>
            {products.slice(0, visibleCount).map(((product,index)=>(
              <ProductCard key={product.id || index} product={product}/>
            )))}
          </div>
          <div ref={loaderRef} className='h-8 flex justify-center items-center'>
            {loadingMore && <div className='text-gray-600'>Loading more...</div>}
          </div>
        </div>
  )
}

export default Shop