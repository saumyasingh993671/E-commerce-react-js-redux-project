import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    products: [],
    totalQuantity: 0,
    totalPrice: 0
}

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        // payload: { id, name, price, image, quantity }
        addToCart(state, action) {
            const newItem = action.payload;
            const qty = Number(newItem.quantity) || 1;
            const existing = state.products.find((item) => Number(item.id) === Number(newItem.id));
            if (existing) {
                existing.quantity += qty;
                existing.totalPrice = existing.quantity * existing.price;
            } else {
                state.products.push({
                    id: newItem.id,
                    name: newItem.name,
                    price: newItem.price,
                    quantity: qty,
                    totalPrice: (newItem.price || 0) * qty,
                    image: newItem.image
                });
            }

            // Recalculate totals
            state.totalQuantity = state.products.reduce((sum, item) => sum + item.quantity, 0);
            state.totalPrice = state.products.reduce((sum, item) => sum + item.totalPrice, 0);
        },
        removeFromCart(state, action) {
            const id = action.payload;
            state.products = state.products.filter((item) => Number(item.id) !== Number(id));

            // Recalculate totals
            state.totalQuantity = state.products.reduce((sum, item) => sum + item.quantity, 0);
            state.totalPrice = state.products.reduce((sum, item) => sum + item.totalPrice, 0);
        },
        increaseQuantity(state, action) {
            const id = action.payload;
            const findItem = state.products.find((item) => Number(item.id) === Number(id));

            if (findItem) {
                findItem.quantity++;
                findItem.totalPrice = findItem.quantity * findItem.price;
            }

            state.totalQuantity = state.products.reduce((sum, item) => sum + item.quantity, 0);
            state.totalPrice = state.products.reduce((sum, item) => sum + item.totalPrice, 0);
        },
        decreaseQuantity(state, action) {
            const id = action.payload;
            const findItem = state.products.find((item) => Number(item.id) === Number(id));
            if (findItem) {
                if (findItem.quantity > 1) {
                    findItem.quantity--;
                    findItem.totalPrice = findItem.quantity * findItem.price;
                } else {
                    // remove if quantity becomes 0
                    state.products = state.products.filter((item) => Number(item.id) !== Number(id));
                }
            }

            state.totalQuantity = state.products.reduce((sum, item) => sum + item.quantity, 0);
            state.totalPrice = state.products.reduce((sum, item) => sum + item.totalPrice, 0);
        },
    },
})

export const { addToCart, removeFromCart, increaseQuantity, decreaseQuantity } = cartSlice.actions;
export default cartSlice.reducer;