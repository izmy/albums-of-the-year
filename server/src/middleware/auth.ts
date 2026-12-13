import * as express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.types";

interface VerifiedUserData {
  _id: string;
}

export type RequestWithVerifiedUserData = express.Request & {
  verifiedUser?: VerifiedUserData;
};

export const auth = async (
  req: RequestWithVerifiedUserData,
  res: express.Response,
  next: express.NextFunction
) => {
  try {
    const token = req.header("x-auth-token");
    if (!token) {
      return res
        .status(401)
        .json({ msg: "No authentication token, authorization denied." });
    }

    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY ?? ""
    ) as VerifiedUserData;

    if (!verified) {
      return res
        .status(401)
        .json({ msg: "Token verification failed, authorization denied." });
    }

    if (!verified._id) {
      return res.status(401).json({ msg: "Invalid account." });
    }

    const user = await User.findById(verified._id).select("active");
    if (!user || user.active === false) {
      return res.status(403).json({ msg: "Account is unavailable." });
    }

    req.verifiedUser = verified;
    next();
  } catch (err) {
    if (err instanceof Error) {
      res.status(500).json({ error: err.message });
    }
  }
};
