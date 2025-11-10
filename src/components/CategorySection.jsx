import React, { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import electronic1 from "../assets/Images/electronic1.jpg";
import fashion from "../assets/Images/fashion.jpg";
import kitchen_and_home from "../assets/Images/kitchen_and_home.jpg";
import mens_clothing from "../assets/Images/mens_clothing.jpg";
import mens_shoes from "../assets/Images/mens_shoes.jpg";
import women_clothing from "../assets/Images/women_clothing.jpg";
import women_shoes from "../assets/Images/women_shoes.jpg";
import sports from "../assets/Images/sports.jpg";

const CategorySection = () => {
    const scrollRef = useRef(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)
    const [isDragging, setIsDragging] = useState(false)
    const [startX, setStartX] = useState(0)
    const [scrollLeft, setScrollLeft] = useState(0)
    
    // Check scroll position to show/hide buttons
    const checkScroll = () => {
        if (!scrollRef.current) return
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
        setCanScrollLeft(scrollLeft > 0)
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth)
    }

    useEffect(() => {
        const el = scrollRef.current
        if (el) {
            el.addEventListener('scroll', checkScroll)
            // Initial check
            checkScroll()
            // Check after images load
            window.addEventListener('load', checkScroll)
            // Check on window resize
            window.addEventListener('resize', checkScroll)
            
            return () => {
                el.removeEventListener('scroll', checkScroll)
                window.removeEventListener('load', checkScroll)
                window.removeEventListener('resize', checkScroll)
            }
        }
    }, [])

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowLeft') scroll('left')
            if (e.key === 'ArrowRight') scroll('right')
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = direction === 'left' ? -350 : 350
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
        }
    }

    // Touch/mouse drag scroll
    const handleDragStart = (e) => {
        setIsDragging(true)
        setStartX(e.type === 'mousedown' ? e.pageX - scrollRef.current.offsetLeft : e.touches[0].pageX - scrollRef.current.offsetLeft)
        setScrollLeft(scrollRef.current.scrollLeft)
    }

    const handleDragEnd = () => {
        setIsDragging(false)
    }

    const handleDragMove = (e) => {
        if (!isDragging) return
        e.preventDefault()
        const x = e.type === 'mousemove' ? e.pageX - scrollRef.current.offsetLeft : e.touches[0].pageX - scrollRef.current.offsetLeft
        const distance = (x - startX) * 2
        scrollRef.current.scrollLeft = scrollLeft - distance
    }
    const categories= [
        {
            title: 'Electronics',
            slug: 'electronics',
            imageUrl: electronic1,
        },
        {
            title: 'Fashion',
            slug: 'fashion',
            imageUrl: fashion,
        },
        {
            title: 'Home & Kitchen',
            slug: 'home',
            imageUrl: kitchen_and_home,
        },
        {
            title: "Men's Clothing",
            slug: 'mens-clothing',
            imageUrl: mens_clothing,
        },
        {
            title: "Men's Shoes",
            slug: 'mens-shoes',
            imageUrl: mens_shoes,
        },
        {
            title: "Women's Clothing",
            slug: 'womens-clothing',
            imageUrl: women_clothing,
        },
        {
            title: "Women's Shoes",
            slug: 'womens-shoes',
            imageUrl: women_shoes,
        },
        {
            title: 'Sports',
            slug: 'sports',
            imageUrl: sports,
        },
    ];
  return (
    <div className='container mx-auto relative'>
        {/* Left scroll button */}
        {canScrollLeft && (
            <button 
                onClick={() => scroll('left')}
                className='absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-2 rounded-full shadow-md hover:bg-white transition-opacity duration-300'
                aria-label="Scroll left"
            >
                <FaChevronLeft className='w-6 h-6 text-gray-800' />
            </button>
        )}

        {/* Scrollable container */}
        <div 
            ref={scrollRef}
            className='flex overflow-x-auto gap-6 py-4 px-8 scroll-smooth hide-scrollbar select-none'
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
        >
            {categories.map((category,index)=>(
                <Link 
                    key={index} 
                    to={`/category/${category.slug}`} 
                    className='relative h-64 w-80 flex-shrink-0 transform transition-transform duration-300 hover:scale-105'
                >
                    <img 
                        src={category.imageUrl} 
                        alt={category.title}
                        className='w-full h-full object-cover rounded-lg shadow-md'
                    />
                    <div className='absolute top-20 left-12'>
                        <p className='text-xl font-bold text-white drop-shadow-lg'>{category.title}</p>
                    </div>
                </Link>
            ))}
        </div>

        {/* Right scroll button */}
        {canScrollRight && (
            <button 
                onClick={() => scroll('right')}
                className='absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 p-2 rounded-full shadow-md hover:bg-white transition-opacity duration-300'
                aria-label="Scroll right"
            >
                <FaChevronRight className='w-6 h-6 text-gray-800' />
            </button>
        )}

        {/* Hide scrollbar */}
        <style jsx>{`
            .hide-scrollbar::-webkit-scrollbar {
                display: none;
            }
        `}</style>
    </div>
  )
}

export default CategorySection