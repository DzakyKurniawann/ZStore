import {createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import axios from "axios";

export const createCheckout = createAsyncThunk("checkout/createCheckout", async(checkoutData, {rejectWithValue}) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/checkout`, checkoutData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`
        },
      }
    );
    return response.data;
  } catch(error) {
    console.error(error);
    return rejectWithValue(error.response?.data || {message: "Failed to create checkout"});
  }
});

export const payCheckout = createAsyncThunk(
  "checkout/payCheckout",
  async({id, paymentStatus, paymentDetails}, {rejectWithValue}) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${id}/pay`,
        {paymentStatus, paymentDetails},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`
          },
        }
      );
      return response.data;
    } catch(error) {
      return rejectWithValue(error.response?.data || {message: "Payment failed"});
    }
  }
);

export const finalizeCheckout = createAsyncThunk(
  "checkout/finalizeCheckout",
  async(id, {rejectWithValue}) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${id}/finalize`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`
          },
        }
      );
      return response.data;
    } catch(error) {
      return rejectWithValue(error.response?.data || {message: "Checkout failed"});
    }
  }
);

const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    checkout: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.checkout = action.payload;
      })
      .addCase(createCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      .addCase(payCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(payCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.checkout = action.payload;
      })
      .addCase(payCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      .addCase(finalizeCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(finalizeCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.checkout = action.payload;
      })
      .addCase(finalizeCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      });
  }
})

export default checkoutSlice.reducer;