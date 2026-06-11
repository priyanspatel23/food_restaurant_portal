import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const response = await api.post('/auth/login', credentials);
        localStorage.setItem('zomato_partner_token', response.data.data.token);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const register = createAsyncThunk('auth/register', async (formData, { rejectWithValue }) => {
    try {
        const response = await api.post('/auth/register', formData);
        localStorage.setItem('zomato_partner_token', response.data.data.token);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get('/auth/me');
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

const initialState = {
    user: null,
    token: localStorage.getItem('zomato_partner_token') || null,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            localStorage.removeItem('zomato_partner_token');
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.token = action.payload.token;
            })
            .addCase(login.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(register.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(register.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.token = action.payload.token;
            })
            .addCase(register.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

            .addCase(fetchMe.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchMe.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(fetchMe.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
    }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
