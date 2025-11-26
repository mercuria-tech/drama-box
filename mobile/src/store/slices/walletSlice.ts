import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {walletService} from '../../services/api/walletService';

interface WalletState {
  coinsBalance: number;
  cryptoBalance: number;
  transactions: any[];
  isLoading: boolean;
}

const initialState: WalletState = {
  coinsBalance: 0,
  cryptoBalance: 0,
  transactions: [],
  isLoading: false,
};

export const fetchWalletBalance = createAsyncThunk(
  'wallet/fetchBalance',
  async (userId: string) => {
    const [coins, crypto] = await Promise.all([
      walletService.getCoinsBalance(userId),
      walletService.getCryptoBalance(userId),
    ]);
    return {coins, crypto};
  },
);

export const fetchTransactions = createAsyncThunk(
  'wallet/fetchTransactions',
  async (userId: string) => {
    return await walletService.getTransactions(userId);
  },
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    updateCoinsBalance: (state, action) => {
      state.coinsBalance = action.payload;
    },
    updateCryptoBalance: (state, action) => {
      state.cryptoBalance = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchWalletBalance.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchWalletBalance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.coinsBalance = action.payload.coins;
        state.cryptoBalance = action.payload.crypto.balance;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.transactions = action.payload;
      });
  },
});

export const {updateCoinsBalance, updateCryptoBalance} = walletSlice.actions;
export default walletSlice.reducer;

