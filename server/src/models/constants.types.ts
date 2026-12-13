import mongoose from "mongoose";

export const CONSTANTS_PHASES = ["NOMINATION", "VOTING", "RESULTS"] as const;

export interface Constants extends mongoose.Document {
  phase: typeof CONSTANTS_PHASES[number];
  lastTokenReset: Date;
}

const constantsSchema = new mongoose.Schema({
  voting: { type: String, required: true },
  phase: { type: String, enum: [...CONSTANTS_PHASES] },
});

export default mongoose.model<Constants>("constants", constantsSchema);
