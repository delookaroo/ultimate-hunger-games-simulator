import { createInitialSimulation, advanceSimulation } from './src/engine/simulator';
import { Courage, Morality, Pronouns, TributeSetup } from './src/engine/types';

function makeRoster(count: number): TributeSetup[] {
  const districts = 13;
  const perDistrict = Math.round(count / districts);
  const moralities: Morality[] = ['good', 'neutral', 'evil'];
  const courages: Courage[] = ['brave', 'neutral', 'cowardly'];
  const pronouns: Pronouns[] = ['he/him', 'she/her', 'they/them'];
  const out: TributeSetup[] = [];
  let idx = 1;
  for (let d = 1; d <= districts; d++) {
    for (let s = 1; s <= perDistrict; s++) {
      out.push({
        id: `t_${idx}`,
        district: d,
        slot: s,
        name: `Tribute${idx}`,
        pronouns: pronouns[idx % pronouns.length],
        str: Math.floor(Math.random() * 5),
        dex: Math.floor(Math.random() * 5),
        int: Math.floor(Math.random() * 5),
        cha: Math.floor(Math.random() * 5),
        morality: moralities[idx % moralities.length],
        courage: courages[(idx + d) % courages.length],
        isEdited: false,
      });
      idx++;
    }
  }
  return out;
}

const ARCTIC_GAMES = 40;
let thingWins = 0;
let humanWins = 0;
let noVictor = 0;
let fuelBlackouts = 0;
let brownoutsOrFuelBlackouts = 0;
let earlyBloodTestViolations = 0;
let totalBloodTests = 0;
let totalAssimilated = 0;
let maxExposedBySingleTribute = 0;
let tributesWith2PlusExposures = 0;
let maxBloodTestsBySingleTribute = 0;
let tributesWith2PlusBloodTests = 0;

for (let g = 0; g < ARCTIC_GAMES; g++) {
  const roster = makeRoster(104);
  let { engineState } = createInitialSimulation(roster, {
    arenaThemeSelection: 'specific',
    arenaThemeId: 'arctic_station',
  });
  let safety = 0;
  let prevBloodTests = 0;
  let hadFuelBlackout = false;
  let hadBrownout = false;

  while (!engineState.gameOver && safety < 220) {
    safety++;
    const res = advanceSimulation(engineState);
    engineState = res.engineState;
    const livingAfter = engineState.tributeOrder.filter((id) => engineState.tributes[id]?.alive).length;
    const curTests = engineState.arcticStats?.bloodTestsRun ?? 0;
    const delta = curTests - prevBloodTests;
    if (delta > 0) {
      totalBloodTests += delta;
      if (livingAfter > 52) earlyBloodTestViolations += delta;
    }
    prevBloodTests = curTests;
    if ((engineState.arcticSystems?.generatorFuel ?? 100) <= 0) hadFuelBlackout = true;
    if ((engineState.arcticSystems?.generatorFuel ?? 100) <= 35) hadBrownout = true;
  }

  const winners = engineState.tributeOrder
    .map((id) => engineState.tributes[id])
    .filter((t) => t && t.alive);
  const escapedThings = engineState.arcticSystems?.escapedThings?.length ?? 0;
  const thingWon =
    (winners.length > 0 && winners.every((w) => w.isAssimilatedThing)) ||
    (winners.length === 0 && escapedThings > 0) ||
    Boolean(engineState.arcticThingVictory);

  if (thingWon) thingWins++;
  else if (winners.length > 0) humanWins++;
  else noVictor++;

  if (hadFuelBlackout) fuelBlackouts++;
  if (hadBrownout || hadFuelBlackout) brownoutsOrFuelBlackouts++;
  totalAssimilated += engineState.arcticStats?.totalAssimilated ?? 0;

  for (const id of engineState.tributeOrder) {
    const t = engineState.tributes[id];
    const exp = t.arcticThingsExposedCount ?? 0;
    const bt = t.arcticBloodTestsConducted ?? 0;
    if (exp > maxExposedBySingleTribute) maxExposedBySingleTribute = exp;
    if (exp >= 2) tributesWith2PlusExposures++;
    if (bt > maxBloodTestsBySingleTribute) maxBloodTestsBySingleTribute = bt;
    if (bt >= 2) tributesWith2PlusBloodTests++;
  }
}

console.log(
  JSON.stringify(
    {
      games: ARCTIC_GAMES,
      thingWins,
      thingWinPct: +((thingWins / ARCTIC_GAMES) * 100).toFixed(1),
      humanWins,
      noVictor,
      fuelBlackouts,
      fuelBlackoutPct: +((fuelBlackouts / ARCTIC_GAMES) * 100).toFixed(1),
      brownoutsOrFuelBlackouts,
      brownoutPct: +((brownoutsOrFuelBlackouts / ARCTIC_GAMES) * 100).toFixed(1),
      earlyBloodTestViolations,
      avgBloodTestsPerGame: +(totalBloodTests / ARCTIC_GAMES).toFixed(1),
      avgAssimilatedPerGame: +(totalAssimilated / ARCTIC_GAMES).toFixed(1),
      maxExposedBySingleTribute,
      tributesWith2PlusExposures,
      maxBloodTestsBySingleTribute,
      tributesWith2PlusBloodTests,
    },
    null,
    2
  )
);
