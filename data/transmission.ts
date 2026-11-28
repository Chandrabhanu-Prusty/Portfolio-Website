type LocalVisual = `/cinematics/moshi-moshi/${string}`;
export type TransmissionAssets = {
  visual: { mode: "procedural" }
    | { mode: "video"; webm?: LocalVisual; mp4: LocalVisual; poster?: LocalVisual;
        dialogueAt: number; dialogueEnd: number }
    | { mode: "layers"; cabin: LocalVisual; sleeping: LocalVisual; awake: LocalVisual };
  flag?: LocalVisual;
};
export const transmission: TransmissionAssets = {
  visual: {
    mode: "video",
    mp4: "/cinematics/moshi-moshi/intro.mp4",
    poster: "/cinematics/moshi-moshi/poster.webp",
    dialogueAt: 6.10,
    dialogueEnd: 7.07,
  },
};
export const dialogue = "Moshi Moshi~";
