// Round state factory: builds walls, actors, items and mill systems from a level.
import { ROUND_META } from '../config.js';
import { buildWalls } from '../world/rooms.js';
import { refreshCoverRects } from '../world/cover.js';
import { initWarden } from '../world/patrol.js';
import { initPlayer } from '../actors/player.js';
import { initSystems } from '../systems/siteSystems.js';
import { initTools } from '../items/tools.js';

export function createRoundState(level, opts = {}) {
  const meta = ROUND_META[level.n - 1];
  const { walls, doorGaps } = buildWalls(level.rooms);
  const state = {
    level,
    meta,
    roundIndex: level.n - 1,
    rooms: level.rooms,
    walls,
    doorGaps,
    player: initPlayer(level),
    wardens: level.wardens.map((w, i) =>
      initWarden({ ...w, route: w.route.map((p) => ({ ...p })) }, i),
    ),
    lamps: level.lamps.map((l) => ({ ...l })),
    bales: (level.bales ?? []).map((b) => ({ ...b })),
    rugs: (level.rugs ?? []).map((r) => ({ ...r })),
    boards: (level.boards ?? []).map((b) => ({ ...b })),
    shelves: (level.shelves ?? []).map((s) => ({ ...s })),
    lootItems: level.lootItems.map((i) => ({ ...i })),
    exit: { ...level.exit },
    exitLabel: level.exitLabel ?? 'CANAL DOOR',
    tutorial: level.tutorial ?? null,
    tools: initTools(level),
    selected: 0,
    loot: opts.startLoot ?? 0,
    alarm: 0,
    alarmPercentOverride: null,
    alarmFillOverride: null,
    time: 0,
    silk: { taken: 0, total: level.lootItems.length },
    alertState: 'unheard',
    alertStateOverride: null,
    nearMiss: null,
    nearMissTimer: 0,
    seenLock: 0,
    seenBadgeTimer: 0,
    bellsRung: 0,
    prizeLifted: false,
    lockProgress: 0,
    projectiles: [],
    clouds: [],
    noiseEvents: [],
    landings: [],
    pickups: [],
    systems: {},
    coverRects: [],
    hint: null,
    frozen: false,
    shot: null,
    lamplightOverride: null,
    footfallOverride: null,
    footfallWordOverride: null,
    hearingRadiusOverride: null,
    brassEyeFlash: 0,
    pinched: 0,
    status: 'playing',
  };
  initSystems(level, state);
  refreshCoverRects(state);
  return state;
}
