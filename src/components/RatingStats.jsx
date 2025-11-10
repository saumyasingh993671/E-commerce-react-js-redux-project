import React from 'react'
import { FaStar } from 'react-icons/fa'

const RatingStats = ({ ratings }) => {
  // Calculate stats
  const total = ratings.length
  if (total === 0) return null

  const statsByStars = Array.from({ length: 5 }, (_, i) => {
    const count = ratings.filter(r => r.stars === i + 1).length
    const percentage = Math.round((count / total) * 100)
    return { stars: i + 1, count, percentage }
  }).reverse() // 5 stars first

  return (
    <div className="bg-gray-50 rounded-lg p-4 mb-4">
      <h4 className="text-sm font-semibold mb-3">Rating Distribution</h4>
      <div className="space-y-2">
        {statsByStars.map(({ stars, count, percentage }) => (
          <div key={stars} className="flex items-center text-sm">
            <div className="w-20 flex items-center">
              <span className="mr-1">{stars}</span>
              <FaStar className="text-yellow-400 w-4 h-4" />
            </div>
            <div className="flex-1 h-4 mx-2 bg-gray-200 rounded overflow-hidden">
              <div
                className="h-full bg-yellow-400 transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="w-16 text-right text-gray-600">
              {percentage}% ({count})
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RatingStats