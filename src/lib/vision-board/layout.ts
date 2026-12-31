import { BOARD_FORMATS, type BoardFormat } from "@/lib/vision-board/config";
import type { BoardState, Placement } from "@/lib/vision-board/types";

/* Changes the board's shape. The current spots are kept for this shape, and
   pieces return to where they were last placed in the new shape. A piece
   that has never been placed in the new shape is scaled over from the
   current one. */
export function switchFormat(state: BoardState, next: BoardFormat): BoardState {
  if (next === state.format) {
    return state;
  }
  const from = BOARD_FORMATS[state.format];
  const to = BOARD_FORMATS[next];
  const sx = to.width / from.width;
  const sy = to.height / from.height;
  /* Between "fits the narrow side" and "keeps the same area", so pieces
     neither shrink to specks on a tall board nor pile on top of each other. */
  const size = Math.sqrt(Math.min(sx, sy) * Math.sqrt(sx * sy));

  const current: Record<string, Placement> = {};
  for (const item of state.items) {
    current[item.id] = {
      x: item.x,
      y: item.y,
      w: item.w,
      rotation: item.rotation,
    };
  }
  const saved = state.layouts?.[next] ?? {};

  return {
    ...state,
    format: next,
    layouts: { ...state.layouts, [state.format]: current },
    items: state.items.map((item) => {
      const spot = saved[item.id];
      if (spot) {
        return { ...item, ...spot };
      }
      return {
        ...item,
        x: Math.min(to.width, Math.max(0, item.x * sx)),
        y: Math.min(to.height, Math.max(0, item.y * sy)),
        w: item.w * size,
      };
    }),
  };
}
