import React from 'react'
import {Categories} from '../assets/mockData'
import image3 from '../assets/Images/image3.jpg'
import InfoSection from '../components/InfoSection'
import CategorySection from '../components/CategorySection'
import { useDispatch, useSelector } from 'react-redux'
import ProductCard from '../components/ProductCard'
import Shop from './Shop'


const Home = () => {
  const dispatch=useDispatch()
  const products = useSelector(state=> state.product)

  // fixed visible count for Top Products (no load-more)
  const VISIBLE_COUNT = 8

  return (
    <div>
    <div className='bg-white mt-2 px-4 md:px-16 lg:px-24'>
        <div className='container mx-auto py-4 flex flex-col md:flex-row space-x-2'>
            <div className='w-full md:w-3/12'>
              <div className='bg-red-600 text-white text-xs font-bold px-2 py-2.5'>SHOP BY CATEGORIES</div>
                <ul className='space-y-4 bg-gray-100 p-3'>
                  {Categories.map((category,index)=>(
                      <li key={index} className='flex items-center text-sm font-medium'>
                          <div className='w-2 h-2 border border-red-500 rounded-full mr-2'></div>
                          {category}
                      </li>
                  ))}
                </ul>
            </div>
                <div className='w-full md:w-9/12 mt-8 md:mt-0 h-96 relative'>
                  <img src={image3} alt="" className='h-full w-full'/>
                  <div className='absolute top-16 left-8'>
                    <p className='text-gray-600 mb-4'>Code With Yourself</p>
                    <h2 className='text-3xl font-bold'>WELCOME TO E-SHOP</h2>
                    <p className='text-xl mt-2.5 font-bold text-gray-800'>MILLIONS+ PRODUCTS</p>
                    <button className='bg-red-600 px-8 py-1.5 text-white mt-4 hover:bg-red-700 transform transition-transform duration-300 hover:scale-105'>SHOP NOW</button>
                  </div>
                </div>
        </div>
        <InfoSection/>
        <CategorySection />

        {/* Fallback banner when using demo/mock data due to network issues */}
        {products.usedFallback && (
          <div className='container mx-auto mt-4'>
            <div className='bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3'>
              Showing demo products due to no internet connection.
            </div>
          </div>
        )}
        <div className='container mx-auto py-12'>
          <h2 className='text-2xl font-bold mb-6 text-center'>Top Products</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6'>
            {(() => {
              // Determine recommended products: prefer rated items >=4 or priced below/equal to average price
              const all = (products.products || []).slice()
              if (all.length === 0) return null
              const prices = all.map(p => Number(p.price) || 0).filter(Boolean)
              const avgPrice = prices.length ? (prices.reduce((a,b)=>a+b,0)/prices.length) : Infinity
              const recommended = all.filter(p => (p.raw && Number(p.raw.rating) >= 4) || (Number(p.price) <= avgPrice))
              const list = recommended.length ? recommended : all
              return list.slice(0, VISIBLE_COUNT).map((product, index) => (
                <ProductCard key={product.id || index} product={product} />
              ))
            })()}
          </div>
          {/* no load-more: only showing a fixed set of top products */}
        </div>
        
    </div>
    <Shop />
    </div>
  )
}

export default Home