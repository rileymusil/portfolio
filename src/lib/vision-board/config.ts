/* Copy that Riley may want to change lives here, in one place. */
export const visionBoardCopy = {
  pageTitle: "Create Your 2027 Vision Board",
  pageIntro:
    "Cut photos out like magazine clippings, add words and stickers, and ring in the new year with a board of your own.",
  /* Printed on the Story image people share. */
  shareTitle: "My 2027 vision board",
  shareLine: "Make your 2027 board at",
  shareUrl: "rileymusil.com",
  /* Small tag in the corner of a downloaded board. */
  downloadTag: "rileymusil.com",
};

/* Board sizes in pixels. A board is exported at exactly this size. */
export const BOARD_FORMATS = {
  landscape: { label: "Wide", width: 1920, height: 1200 },
  square: { label: "Square", width: 1600, height: 1600 },
  story: { label: "Phone", width: 1080, height: 1920 },
} as const;

export type BoardFormat = keyof typeof BOARD_FORMATS;

export const STORY_SIZE = { width: 1080, height: 1920 };
