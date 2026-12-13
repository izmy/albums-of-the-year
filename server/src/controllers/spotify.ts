import axios from "axios";
import qs from "qs";

interface SpotifyAccessToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export const getSpotifyAccessToken = async () => {
  const { data } = await axios.post<SpotifyAccessToken>(
    "https://accounts.spotify.com/api/token",
    qs.stringify({ grant_type: "client_credentials" }),
    {
      headers: {
        Authorization: process.env.SPOTIFY_AUTHORIZATION,
      },
      timeout: 5000,
    }
  );

  return { ...data, expires_at: Date.now() + data.expires_in * 1000 };
};
