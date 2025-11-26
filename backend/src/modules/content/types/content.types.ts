export interface SeriesListItem {
  id: string;
  thumbnailUrl: string;
  productionCountry: string | null;
  totalEpisodes: number;
  isFeatured: boolean;
  views: number;
  title: string;
  description: string | null;
  genre: string | null;
  createdAt: Date;
}

export interface SeriesDetail extends SeriesListItem {
  episodes: EpisodeListItem[];
}

export interface EpisodeListItem {
  id: string;
  episodeNumber: number;
  durationSecs: number;
  coinCost: number;
  isFree: boolean;
  views: number;
  title: string | null;
  subtitleUrl: string | null;
  isUnlocked?: boolean;
  videoProvider?: 'theta' | 'direct';
}

export interface EpisodeDetail {
  id: string;
  seriesId: string;
  episodeNumber: number;
  videoUrl: string;
  videoProvider: 'theta' | 'direct';
  durationSecs: number;
  coinCost: number;
  isFree: boolean;
  views: number;
  title: string | null;
  subtitleUrl: string | null;
  seriesTitle: string;
  isUnlocked: boolean;
  nextEpisodeId: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

