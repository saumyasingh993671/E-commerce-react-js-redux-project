import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'   // Tailwind included
import App from './App'
import { Provider } from 'react-redux'
import store from './redux/store'
import { fetchProducts } from './redux/productSlice'


const root = ReactDOM.createRoot(document.getElementById('root'))

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App/>
    </Provider>
  </React.StrictMode>,
)

// Start products fetch early so routes that mount directly can read products
store.dispatch(fetchProducts())

