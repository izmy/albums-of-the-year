import * as React from "react";
import { ConstantsPhase } from "./constants.types";

export enum Role {
  ADMIN = "ADMIN",
  VOTER = "VOTER",
  EDITOR = "EDITOR",
}

export type User = {
  _id: string;
  login: string;
  name: string;
  email: string;
  role: Role[];
  picture?: string;
  active?: boolean;
  voteCounts?: { type: string; count: number }[];
};

export type UserData = {
  user?: User;
  token?: string;
  phase?: ConstantsPhase;
};

export type UserList = { [key: string]: User };

export type UserContextType = {
  userData: UserData | null;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
};
