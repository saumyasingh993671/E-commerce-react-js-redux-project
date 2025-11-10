# project summary

A Vite + React frontend for a small e‑commerce site. It provides browsing by category, product listing and detail views, cart management, simple auth UI, and checkout/order pages. Mock data is used for development and Redux handles app state.

# Key features (most important)

1) Browse products and categories (category pages + filters)
2) Product detail page with reviews/ratings
3) Add/remove/update items in a shopping cart
4) Cart → Checkout → Order pages (UI flow)
5) Login/Register forms (UI only) and address management
6) Reusable UI: Navbar, Footer, Modals, ProductCard, Rating components
7) Mock data in src/mockData.jsx and src/categoryMockData.js

# Implementation (essential)

1) Tech: React (JSX), Redux slices (src/redux/*.jsx), Vite dev server
2) Entry points: main.jsx mounts the app and store; App.jsx holds routes/layout
3) State: cartSlice.jsx, productSlice.jsx, categorySlice.jsx; UI dispatches actions to update state
4) Assets: images in assets and src/Images/; components in components; pages in pages

# Quick start (PowerShell)

npm install
npm run dev
# build for production
npm run build

# Minimal contract & edge cases

1) Inputs: product/category lists (mock or API), user actions (add to cart, submit review, forms).
2) Outputs: UI updates, Redux state changes, toasts/modals, navigation.
Edge cases to watch: empty product lists, adding duplicate items (handle quantities), and form validation for checkout/address.