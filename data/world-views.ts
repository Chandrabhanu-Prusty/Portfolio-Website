export const worldViews = [
  ["overview", "World overview"],
  ["aerial", "Aerial"],
  ["follow", "Follow Going Merry"],
  ["passage", "Reverse Mountain"],
  ["shore", "Dawn coast"],
] as const;

export type WorldView = (typeof worldViews)[number][0];
export type WorldStatus = "loading" | "ready" | "model-error" | "unavailable" | "context-lost";
