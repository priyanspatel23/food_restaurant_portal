import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import foodReducer from './features/foodSlice';
import orderReducer from './features/orderSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        foods: foodReducer,
        orders: orderReducer,
    },
});
