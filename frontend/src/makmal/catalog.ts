/**
 * What the SirkitLab pickers offer.
 *
 * Upstream Velxio's picker doubles as a shop window: "ONLINE" cards advertise
 * parts that only exist on velxio.dev (they link there), and "PRO" boards
 * (STM32, the QEMU Raspberry Pi family) can be placed but never run without
 * Velxio's paid backend. In a self-hosted INTAN training lab neither can be
 * used, so participants should not see them.
 *
 * - Online-only ads go through upstream's own suppression hook, called once
 *   when this module loads (before any picker renders).
 * - Pro boards are filtered out of the component picker and the new-project
 *   dialog with `offeredBoard`.
 */
import { isProBoardKind } from '../lib/proBoardGate';
import { ONLINE_ONLY_BOARD_ADS, ONLINE_ONLY_COMPONENT_ADS, suppressOnlineOnlyAds } from '../lib/onlineOnlyBoards';

suppressOnlineOnlyAds([...ONLINE_ONLY_BOARD_ADS, ...ONLINE_ONLY_COMPONENT_ADS].map((ad) => ad.id));

/** True when SirkitLab offers this board in its pickers. */
export function offeredBoard(kind: string): boolean {
  return !isProBoardKind(kind);
}
