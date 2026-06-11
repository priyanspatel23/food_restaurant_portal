import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

export const fetchFoods = createAsyncThunk('foods/fetch', async (params, { rejectWithValue }) => {
    try {
        const response = await api.get('/foods', { params });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const addFood = createAsyncThunk('foods/add', async (formData, { rejectWithValue }) => {
    try {
        const response = await api.post('/foods', formData);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const updateFood = createAsyncThunk('foods/update', async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await api.put(`/foods/${id}`, data);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const deleteFood = createAsyncThunk('foods/delete', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/foods/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

const foodSlice = createSlice({
    name: 'foods',
    initialState: {
        items: [],
        loading: false,
        error: null,
        total: 0
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFoods.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchFoods.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || [];
                state.total = action.payload.count || 0;
            })
            .addCase(fetchFoods.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(addFood.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(addFood.fulfilled, (state, action) => {
                state.loading = false;
                state.items.unshift(action.payload);
                state.total += 1;
            })
            .addCase(addFood.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(updateFood.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(updateFood.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(updateFood.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(deleteFood.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(deleteFood.fulfilled, (state, action) => {
                state.loading = false;
                state.items = state.items.filter(item => item._id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteFood.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
    }
});

export default foodSlice.reducer;
