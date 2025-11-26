import {apiClient} from './apiClient';

export const watchService = {
  trackWatch: async (payload: {
    userId: string;
    episodeId: string;
    watchSeconds: number;
    currentPosition: number;
  }) => {
    const response = await apiClient.instance.post(
      `/episodes/${payload.episodeId}/watch`,
      payload,
    );
    return response.data;
  },

  unlockEpisode: async (userId: string, episodeId: string) => {
    const response = await apiClient.instance.post(
      `/episodes/${episodeId}/unlock`,
      {userId, episodeId},
    );
    return response.data;
  },

  getPlayUrl: async (episodeId: string, userId: string) => {
    const response = await apiClient.instance.get(
      `/episodes/${episodeId}/play`,
      {params: {userId}},
    );
    return response.data.videoUrl;
  },
};

