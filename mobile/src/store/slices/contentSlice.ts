import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {contentService} from '../../services/api/contentService';

interface Series {
  id: string;
  thumbnailUrl: string;
  title: string;
  description: string | null;
  genre: string | null;
  totalEpisodes: number;
  isFeatured: boolean;
}

interface ContentState {
  series: Series[];
  featuredSeries: Series[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ContentState = {
  series: [],
  featuredSeries: [],
  isLoading: false,
  error: null,
};

export const fetchSeries = createAsyncThunk(
  'content/fetchSeries',
  async (params: {language: string; page?: number; limit?: number}) => {
    const response = await contentService.getSeries(params);
    return response;
  },
);

export const fetchFeaturedSeries = createAsyncThunk(
  'content/fetchFeatured',
  async (language: string) => {
    const response = await contentService.getSeries({
      language,
      featured: true,
      limit: 10,
    });
    return response.data;
  },
);

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSeries.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSeries.fulfilled, (state, action) => {
        state.isLoading = false;
        state.series = action.payload.data;
      })
      .addCase(fetchSeries.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch series';
      })
      .addCase(fetchFeaturedSeries.fulfilled, (state, action) => {
        state.featuredSeries = action.payload;
      });
  },
});

export default contentSlice.reducer;

