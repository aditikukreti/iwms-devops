import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
// productSlice imported later if needed

const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export default store;
