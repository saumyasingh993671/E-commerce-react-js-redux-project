import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { mockData } from "../assets/mockData";

// Fetch products from dummyjson and normalize to the app's expected shape
export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async (_, { rejectWithValue }) => {
        // Try fetching from remote API; on any failure, fall back to local mockData
        try {
            const res = await fetch('https://dummyjson.com/products?limit=100')
            if (!res.ok) throw new Error('Network response not ok')
            const data = await res.json()
            // map fields to expected shape: {id, image, name, price}
            const mapped = (data.products || []).map((p) => ({
                id: p.id,
                image: (p.images && p.images.length > 0) ? p.images[0] : p.thumbnail || '',
                name: p.title || p.name || `Product ${p.id}`,
                price: p.price ?? 0,
                raw: p, // keep original in case it's useful
            }))
            return { products: mapped, usedFallback: false }
        } catch (err) {
            // Fallback to bundled mockData
            try {
                const mappedMock = (mockData || []).map((p) => ({
                    id: p.id,
                    image: p.image || '',
                    name: p.name || `Product ${p.id}`,
                    price: p.price ?? 0,
                    raw: p,
                }))
                return { products: mappedMock, usedFallback: true }
            } catch (e) {
                return rejectWithValue((err && err.message) || 'Failed to fetch and fallback')
            }
        }
    }
)

const initialState = {
    products: [],
    loading: false,
    error: null,
    searchTerm: '',
    filteredData: [],
    usedFallback: false,
}

const productSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        setProducts(state, action) {
            state.products = action.payload
        },
            setSingleProduct(state, action) {
                const prod = action.payload
                if (!prod) return
                const idx = state.products.findIndex((p) => Number(p.id) === Number(prod.id))
                if (idx >= 0) {
                    state.products[idx] = prod
                } else {
                    // add to front so it's immediately visible
                    state.products.unshift(prod)
                }
            },
        setSearchTerm(state, action) {
            state.searchTerm = action.payload
            state.filteredData = state.products.filter((product) =>
                product.name.toLowerCase().includes(state.searchTerm.toLowerCase())
            )
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true
                state.error = null
            })
                    .addCase(fetchProducts.fulfilled, (state, action) => {
                        state.loading = false
                        // action.payload is { products, usedFallback }
                        if (action.payload && action.payload.products) {
                            state.products = action.payload.products
                            state.usedFallback = !!action.payload.usedFallback
                        } else {
                            // backward compatibility: payload might be an array
                            state.products = action.payload || []
                            state.usedFallback = false
                        }
                    })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload || 'Failed to load products'
            })
    },
})

export const { setProducts, setSearchTerm, setSingleProduct } = productSlice.actions
export default productSlice.reducer