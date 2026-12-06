// Saves a change to one day's record. Taps run one after another on the latest data,
// so two quick taps on «+ стакан» both count.
import { state, saveDays } from '../../state.js';
import { getDay, putDay } from '../../logic/days.js';
import { toast } from '../dom.js';
import { tapGuard } from '../../logic/guard.js';

/** Shared by every ✕ on the home screen: one delete per double-tap. */
export const allowDelete = tapGuard(700);

export const SAVE_ERROR = 'Не получилось сохранить. Попробуй ещё раз.';

let queue = Promise.resolve();

/**
 * fn(day) returns the new day, { day }, or { error }. Resolves to null on success or the error text.
 * refresh: false keeps the screen as it is (used for the note, saved when the field loses focus).
 */
export function updateDay(ctx, date, fn, { refresh = true } = {}) {
  const run = queue.then(async () => {
    const result = fn(getDay(state.days, date));
    if (result && result.error) return result.error;
    const day = result && result.day ? result.day : result;
    try {
      await saveDays(putDay(state.days, date, day));
    } catch (err) {
      console.error(err);
      toast(SAVE_ERROR);
      return SAVE_ERROR;
    }
    if (refresh) ctx.refresh();
    return null;
  });
  queue = run.catch(() => null);
  return run;
}
