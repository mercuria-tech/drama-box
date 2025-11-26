import {apiClient} from './apiClient';

export const contentService = {
  getSeries: async (params: {
    language: string;
    page?: number;
    limit?: number;
    genre?: string;
    country?: string;
    featured?: boolean;
  }) => {
    const response = await apiClient.instance.get('/series', {params});
    return response.data;
  },

  getSeriesById: async (id: string, language: string) => {
    const response = await apiClient.instance.get(`/series/${id}`, {
      params: {language},
    });
    return response.data;
  },

  getSeriesEpisodes: async (seriesId: string, language: string) => {
    const response = await apiClient.instance.get(
      `/series/${seriesId}/episodes`,
      {params: {language}},
    );
    return response.data;
  },

  getEpisodeById: async (id: string, language: string, userId?: string) => {
    const response = await apiClient.instance.get(`/episodes/${id}`, {
      params: {language, userId},
    });
    return response.data;
  },
};

