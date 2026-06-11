import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

export const fetchOrders = createAsyncThunk('orders/fetch', async (params, { rejectWithValue }) => {
    try {
        const response = await api.get('/orders', { params });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const addOrder = createAsyncThunk('orders/add', async (orderData, { rejectWithValue }) => {
    try {
        const response = await api.post('/orders', orderData);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const updateOrderStatus = createAsyncThunk('orders/updateStatus', async ({ id, status }, { rejectWithValue }) => {
    try {
        const response = await api.put(`/orders/${id}/status`, { status });
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

const orderSlice = createSlice({
    name: 'orders',
    initialState: {
        items: [],
        loading: false,
        error: null,
        total: 0,
        page: 1,
        pages: 1
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.total = action.payload.total || 0;
                state.page = action.payload.page || 1;
                state.pages = action.payload.pages || 1;
            })
            .addCase(fetchOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(addOrder.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(addOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.items.unshift(action.payload);
                state.total += 1;
            })
            .addCase(addOrder.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    }
});

export default orderSlice.reducer;
