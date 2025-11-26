export interface WatchTrackingInput {
  userId: string;
  episodeId: string;
  watchSeconds: number;
  currentPosition: number;
}

export interface WatchTrackingResult {
  watchSeconds: number;
  cryptoEarned: number;
  dailyEarnings: number;
  dailyCap: number;
  remainingCap: number;
}

export interface UnlockEpisodeInput {
  userId: string;
  episodeId: string;
}

export interface UnlockEpisodeResult {
  success: boolean;
  coinsSpent: number;
  remainingCoins: number;
  episodeUnlocked: boolean;
}

