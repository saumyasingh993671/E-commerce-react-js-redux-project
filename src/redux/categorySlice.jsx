import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { categoryMock } from '../assets/categoryMockData'

const CATEGORY_APIS = {
  electronics: 'https://dummyjson.com/products/category/smartphones',
  fashion: "https://fakestoreapi.com/products/category/men's clothing",
  home: 'https://dummyjson.com/products/category/home-decoration',
  'mens-clothing': 'https://dummyjson.com/products/category/mens-shirts',
  'mens-shoes': 'https://dummyjson.com/products/category/mens-shoes',
  'womens-clothing': 'https://dummyjson.com/products/category/womens-dresses',
  'womens-shoes': 'https://dummyjson.com/products/category/womens-shoes',
  sports: 'https://dummyjson.com/products/category/sports-accessories',
  automotive: 'https://dummyjson.com/products/category/automotive',
}

const mapRemoteToProduct = (raw, source = 'dummyjson') => {
  if (!raw) return null
  if (source === 'fakestore') {
    return {
      id: raw.id,
      image: raw.image || '',
      name: raw.title || raw.name || `Product ${raw.id}`,
      price: raw.price ?? 0,
      raw,
    }
  }
  return {
    id: raw.id,
    image: (raw.images && raw.images.length > 0) ? raw.images[0] : raw.thumbnail || raw.image || '',
    name: raw.title || raw.name || raw.description || `Product ${raw.id}`,
    price: raw.price ?? 0,
    raw,
  }
}

export const fetchCategory = createAsyncThunk(
  'category/fetchCategory',
  async (slug, { rejectWithValue }) => {
    const api = CATEGORY_APIS[slug]
    if (!api) return rejectWithValue('Unknown category')
    try {
      const res = await fetch(api)
      if (!res.ok) throw new Error('Network response not ok')
      const data = await res.json()
      let items = []
      if (Array.isArray(data)) {
        items = data.map((r) => mapRemoteToProduct(r, 'fakestore'))
      } else if (data.products) {
        items = data.products.map((r) => mapRemoteToProduct(r, 'dummyjson'))
      } else if (data.items) {
        items = data.items.map((r) => mapRemoteToProduct(r))
      }
      return { slug, products: items, usedFallback: false }
    } catch (err) {
      // fallback to per-category mock
      const fallback = (categoryMock && categoryMock[slug] && categoryMock[slug].length > 0)
        ? categoryMock[slug]
        : []
      const mapped = fallback.map((p) => ({
        id: p.id,
        image: p.image || '',
        name: p.name || `Product ${p.id}`,
        price: p.price ?? 0,
        raw: p,
      }))
      return { slug, products: mapped, usedFallback: true }
    }
  }
)

const initialState = {
  bySlug: {}, // slug -> { loading, error, products, usedFallback }
}

const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategory.pending, (state, action) => {
        const slug = action.meta.arg
        state.bySlug[slug] = { loading: true, error: null, products: [], usedFallback: false }
      })
      .addCase(fetchCategory.fulfilled, (state, action) => {
        const { slug, products, usedFallback } = action.payload
        state.bySlug[slug] = { loading: false, error: null, products, usedFallback }
      })
      .addCase(fetchCategory.rejected, (state, action) => {
        const slug = action.meta.arg
        state.bySlug[slug] = { loading: false, error: action.payload || 'Failed to load', products: [], usedFallback: false }
      })
  },
})

export default categorySlice.reducer
