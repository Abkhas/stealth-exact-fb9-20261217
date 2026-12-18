// Round state factory: builds walls, dressing, actors, ledgers and harbor systems from a level.
import { ROUND_META } from '../config.js';
import { buildWalls } from '../world/rooms.js';
import { buildDressing } from '../world/props.js';
import { refreshCoverRects } from '../world/cover.js';
import { initWarden } from '../world/patrol.js';
import { initPlayer } from '../actors/player.js';
import { initSystems } from '../systems/siteSystems.js';
import { initTools } from '../items/tools.js';
import { initDesks, initLoose, refreshPrize } from '../items/ledgers.js';

export function createRoundState(level, opts = {}) {
  const meta = ROUND_META[level.n - 1];
  const { walls, doorGaps } = buildWalls(level.rooms);
  const dressing = buildDressing(level);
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
    props: dressing.props,
    decals: dressing.decals,
    rugs: dressing.rugs,
    lamps: dressing.lamps,
    boards: (level.boards ?? []).map((b) => ({ ...b })),
    desks: initDesks(level),
    lootItems: initLoose(level),
    exit: { ...level.exit },
    exitLabel: level.exitLabel ?? 'STERN GATE',
    tutorial: level.tutorial ?? null,
    tools: initTools(level),
    selected: 0,
    loot: opts.startLoot ?? 0,
    alarm: 0,
    alarmPercentOverride: null,
    alarmFillOverride: null,
    time: 0,
    ledgers: { taken: 0, banked: 0, paid: 0, lost: 0 },
    carried: null,
    carryPaid: false,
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
    lastSeenRoom: null,
    seenBy: null,
    catchPending: false,
    catchLoss: 0,
    catchLossTimer: 0,
    lastCork: null,
    deskBellFlash: 0,
    bellRungTimer: 0,
    nextMoveOverride: null,
    timesSeen: 0,
    peakSuspicion: 0,
    belief: null,
    beliefLured: 0,
    beliefSource: null,
    forecastOverride: null,
    forecastCache: null,
    botMode: !!opts.botMode,
    blockSegs: [],
    lostValue: 0,
    status: 'playing',
  };
  initSystems(level, state);
  refreshCoverRects(state);
  refreshPrize(state);
  return state;
}
