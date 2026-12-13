import express from "express";
import { getSpotifyAccessToken } from "../controllers/spotify";

const router = express.Router();

type SpotifyToken = Awaited<ReturnType<typeof getSpotifyAccessToken>>;
let cachedToken: SpotifyToken | undefined;
let pendingToken: Promise<SpotifyToken> | undefined;

router.get("/", async (_req, res) => {
  if (cachedToken && Date.now() < cachedToken.expires_at) {
    return res.json(cachedToken);
  }

  if (!pendingToken) {
    pendingToken = getSpotifyAccessToken()
      .then((token) => {
        cachedToken = token;
        return token;
      })
      .finally(() => {
        pendingToken = undefined;
      });
  }

  try {
    return res.json(await pendingToken);
  } catch {
    return res.status(502).json({ error: "Could not obtain a Spotify token." });
  }
});

export default router;
