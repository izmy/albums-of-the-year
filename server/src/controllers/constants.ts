import * as express from "express";
import type { RequestWithVerifiedUserData } from "../middleware/auth";
import Constants, { CONSTANTS_PHASES } from "../models/constants.types";
import User, { Role } from "../models/user.types";

const constantsSort = { _id: 1 };

export const getConstants = async (
  req: express.Request,
  res: express.Response
) => {
  try {
    const constants = await Constants.findOne().sort(constantsSort);
    return res.json(constants ?? undefined);
  } catch (err) {
    return res.status(400).json({ error: "Something went wrong..." });
  }
};

export const patchConstants = async (
  req: RequestWithVerifiedUserData,
  res: express.Response
) => {
  try {
    const user = await User.findById(req.verifiedUser?._id);
    if (!user?.role.includes(Role.ADMIN)) {
      return res.status(403).json({ error: "Administrator role required." });
    }

    const phase = req.body?.phase;
    if (!CONSTANTS_PHASES.some((value) => value === phase)) {
      return res.status(400).json({ error: "Invalid voting phase." });
    }

    const constants = await Constants.findOneAndUpdate(
      {},
      { $set: { phase } },
      { sort: constantsSort, new: true, runValidators: true }
    );
    if (!constants) {
      return res.status(404).json({ error: "Voting settings not found." });
    }

    return res.json({ phase: constants.phase });
  } catch (err) {
    return res.status(500).json({ error: "Could not update voting phase." });
  }
};
