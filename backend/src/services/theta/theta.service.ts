import axios from 'axios';
import { env } from '../../config/env';

const THETA_API_BASE = 'https://api.thetavideoapi.com';

class ThetaService {
  private apiKey?: string;
  private apiSecret?: string;

  constructor() {
    this.apiKey = env.THETA_API_KEY;
    this.apiSecret = env.THETA_API_SECRET;
  }

  async getPlaybackUrl(videoId: string): Promise<string | null> {
    if (!videoId) {
      return null;
    }

    if (!this.apiKey || !this.apiSecret) {
      return null;
    }

    try {
      const response = await axios.get(`${THETA_API_BASE}/video/${videoId}`, {
        headers: {
          Authorization: `Basic ${Buffer.from(`${this.apiKey}:${this.apiSecret}`).toString('base64')}`,
        },
      });

      const playbackUri =
        response.data?.body?.playback_uri || response.data?.body?.playback_urls?.[0];

      return playbackUri || null;
    } catch (error) {
      console.error('Theta playback fetch failed', error);
      return null;
    }
  }
}

export const thetaService = new ThetaService();

