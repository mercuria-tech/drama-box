import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authService} from '../../services/api/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  user: {
    id: string;
    email: string | null;
    phone: string | null;
    countryCode: string;
    language: string;
    walletAddress: string | null;
    coinsBalance: number;
    cryptoBalance: number;
    subscriptionTier: string;
  } | null;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  } | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  tokens: null,
  isLoading: false,
  isAuthenticated: false,
};

export const register = createAsyncThunk(
  'auth/register',
  async (payload: {
    email: string;
    password: string;
    countryCode: string;
    language: string;
    phone?: string;
  }) => {
    const response = await authService.register(payload);
    await AsyncStorage.setItem('accessToken', response.tokens.accessToken);
    await AsyncStorage.setItem('refreshToken', response.tokens.refreshToken);
    return response;
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload: {email: string; password: string}) => {
    const response = await authService.login(payload);
    await AsyncStorage.setItem('accessToken', response.tokens.accessToken);
    await AsyncStorage.setItem('refreshToken', response.tokens.refreshToken);
    return response;
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await AsyncStorage.removeItem('accessToken');
  await AsyncStorage.removeItem('refreshToken');
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthState['user']>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuth: state => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(register.pending, state => {
        state.isLoading = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, state => {
        state.isLoading = false;
      })
      .addCase(login.pending, state => {
        state.isLoading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, state => {
        state.isLoading = false;
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
      });
  },
});

export const {setUser, clearAuth} = authSlice.actions;
export default authSlice.reducer;

