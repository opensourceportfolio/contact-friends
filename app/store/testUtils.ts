import { create } from "zustand";
import { type FriendsSlice, createFriendsSlice } from "./friendsSlice";
import { createUsersSlice, type UserSlice } from "./userSlice";
import { type VisitsSlice, createVisitsSlice } from "./visitsSlice";
import { createLogsSlice, LogsSlice } from "./logSlice";

export type State = UserSlice & FriendsSlice & VisitsSlice & LogsSlice;

// Export a createStore function for testing that doesn't include devtools
export function createStore() {
  return create<State>()((...a) => ({
    ...createUsersSlice(...a),
    ...createFriendsSlice(...a),
    ...createVisitsSlice(...a),
    ...createLogsSlice(...a),
  }));
}
