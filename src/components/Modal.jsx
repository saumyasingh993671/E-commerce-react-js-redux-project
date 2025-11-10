import React from 'react'

const Modal = ({isModelOpen, setIsModelOpen, children}) => {
    if(!isModelOpen) return null;
  return (
    <div className="fixed inset-0 bg-gray-800/70 flex items-center justify-center z-50 backdrop-blur-sm">
        <div className='bg-white rounded-lg shadow-lg p-9 w-full max-w-md relative'>
            <button className='absolute top-4 right-3 text-gray-600 text-2xl hover:text-gray-800' onClick={()=> setIsModelOpen(false)}>&times;</button>
            {children}
        </div>
    </div>
  )
}

export default Modal