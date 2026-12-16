import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-heading"
    >
      <div className="w-full max-w-3xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441]">
          <h2 id="rules-heading" className="text-xl font-bold text-[#F8FAFC]">
            Arena Mechanics Reference
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference"
            className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#CBD5E1] leading-relaxed">
          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Tributes, Stats, Victor Quell &amp; Pre-Game Setup
            </h3>
            <p>
              Each tribute (1 to 8 per district across 12 districts, or 13 with District 13 enabled) starts with 8 stat points distributed across Strength, Dexterity, Intelligence, and Charisma (0 to 4 each, or custom totals if unlocked). Optional portraits, Custom Starting Teams (which lock in alliances instead of random pre-game teams), and opt-in Pre-Game Relationships &amp; Rivalries (Allies, Romantic Couples, and Bitter Rivals) can be configured on the setup screen. You can lock individual tributes or Lock All before randomizing, clear individual slots back to defaults, Auto-Fill Remaining with strictly unused names, or launch a <strong>Victor Quell</strong> to populate unlocked slots with past champions from previous Games. Initial Strength versus Dexterity permanently determines weapon preference. Critical injuries can temporarily lower Strength and Dexterity down to -4, and Intelligence and Charisma down to -2.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Pre-Game Training &amp; Capitol Interviews
            </h3>
            <p>
              Enabling <strong>Pre-Game Training &amp; Interviews</strong> runs a dedicated pre-Bloodbath showcase before tributes enter the arena (and automatically adjusts the default sponsor donation threshold to 100 while doubling Charisma&apos;s base popularity). Tributes train in the Capitol hall, where Charisma, district ties, courage, and morality can forge Loyal Allies, Bitter Rivals, or early Romances (configurable via the <strong>Training Relationships</strong> toggle). Each tribute performs a district- and stat-flavored demonstration for the Gamemakers to earn a score from 0/12 to 12/12—configurable via <strong>Training Score Variance</strong> (Tight, Standard, or Wild)—awarding showcase popularity from -1 (0/12) up to +5 (12/12). Finally, Caesar Flickerman conducts selective Capitol Interviews (toggleable via <strong>Capitol Interviews</strong>) where returning champions boast of prior crowns and bold answers earn +1 to +3 popularity spotlights (or backfire). In <strong>Gamemaker Mode</strong>, you can also override any tribute&apos;s 0–12 score live on the Training page!
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Arena Biomes, Terrain Mechanics &amp; Biome Gear
            </h3>
            <p>
              Choose from five distinct Arena Biomes—<strong>Classic Temperate Arena</strong>, <strong>Scorched Desert Wasteland</strong>, <strong>Frozen Tundra</strong>, <strong>Tropical Jungle</strong>, and <strong>Shattered Urban Ruins</strong>—or select <strong>Random Biome</strong> to roll a surprise setting at launch. Each biome reshapes all four regions with dedicated photography, map icons, natural weather probabilities, hunted prey species, and predator weights (adjustable via the <strong>Predator &amp; Wildlife Multiplier</strong>, where 0&times; disables wildlife predators). In the <strong>Tropical Jungle</strong>, random encounters occur 1.75&times; as often by default and bad encounters heavily favor predators (2.25&times;).
            </p>
            <p>
              <strong>Terrain, Biome Gear &amp; Crafting:</strong> Classic Wilderness includes the <strong>Sickle</strong> (Tier 2 STR slashing melee, 1/3 of Mace spawns), <strong>Javelin</strong> (Tier 2 DEX puncture thrown, 1/3 of Daggers spawns), <strong>Battleaxe</strong> (Tier 4 STR slashing melee, 1/2 of Longsword spawns), and crafted <strong>Blowdart Gun</strong> (Tier 1 DEX ranged crafted with Nightlock berries, inflicting poison injuries). Each non-classic biome also equips unique themed weapons and armor across Cornucopia loot, supply caches, and sponsor drops, adapts escape climbs (sandstone cliffs, frostpines, banyan canopies, or rusted fire escapes), adjusts stealth (+8% in Jungle/Ruins, &minus;6% in open Desert), and unlocks biome crafting: Desert solar water-catch tarps, Tundra fur cloaks, Jungle dart-frog venom coatings, and Ruins scrap-armor reinforcements.
            </p>
            <p>
              <strong>Final Event Window &amp; Twists:</strong> Non-classic Arena Events trigger biome-specific secondary twists controlled by the <strong>Biome Twist Intensity</strong> variable (Off, Standard, or Intense). You can also configure the <strong>Final Event Window</strong> to trigger either by Night window or remaining tribute count (&le; 6, 5, 4, or 3 tributes left).
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Biome Hazards &amp; Wildlife
            </h3>
            <p>
              Every biome replaces or tailors its random encounters, wildlife tiers, Blood Moon apex beasts, regional Arena Events, and Final Events to fit its environment:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#CBD5E1]">
              <li>
                <strong>Classic Temperate Arena:</strong> Original hazards (<em>Quicksand</em>, <em>Tracker Jackers</em>, <em>Jabberjays</em>, <em>Nightlock Berries</em>); wildlife from <em>Timber Rattlesnakes &amp; Copperheads</em> to <em>Wild Boars, Timber Wolves, Grizzly Bears, Mountain Lions, &amp; Bull Elk</em>; Blood Moon apex: <strong>Dire Wolf</strong>; Arena Events: <em>Fire Storm, Monkey Mutt Attack, Acidic Fog, Tidal Wave, Dust Storm, Tornado</em>; Final Events: <em>Mutts, Lizard Mutts, Shrinking Dome, Flooded Arena, Carnivorous Birds, Sudden Blizzard</em>.
              </li>
              <li>
                <strong>Scorched Desert Wasteland:</strong> Bespoke hazards (<em>Unstable Canyon Shale Slide</em>, <em>Blinding Alkali Dust Devil</em>, <em>Blistering Heat Mirage</em>, <em>Caustic Alkali Brine Seep</em>); wildlife including <em>Sidewinder Vipers, Giant Emperor Scorpions, Gila Monsters, Javelinas, Canyon Coyotes, Hyena-Mutts, Canyon Cougars, Giant Rock Monitors, &amp; Dune-Stalker Lions</em>; Blood Moon apex: <strong>Dire Jackal</strong>; Arena Events: <em>Solar Flare Inferno, Scorpion Mutt Swarm, Boiling Alkali Geysers, Mirage Oasis Poisoning, Obsidian Sandstorm, Sinking Dune Sinkhole, Glass-Lightning Dry Storm</em>; Final Events: <em>Solar Mirror Convergence, Burrowing Sandworm Mutts, Obsidian Glass Tempest, Collapsing Canyon Rim</em>.
              </li>
              <li>
                <strong>Frozen Tundra:</strong> Bespoke hazards (<em>Thin Glacial Ice Shelf</em>, <em>Shattering Icicle Ambush</em>, <em>Subzero Whiteout Delirium</em>, <em>Toxic Winter Aconite Berries</em>); wildlife including <em>Snowy Gyrfalcons, Rabid Arctic Foxes, Frost-Burrowing Wolverines, Frost-Tusk Boars, Arctic Wolves, Musk Oxen, Polar Bears, Bull Moose, &amp; Giant Snow Leopards</em>; Blood Moon apex: <strong>Dire Wolf</strong>; Rain &amp; Thunderstorms become <strong>Snowfall</strong> &amp; <strong>Hailstorms</strong>; Arena Events: <em>Glacial Avalanche, Magnetic Aurora Blackout, Subzero Cryo-Mist, Shattering Ice Shelf, Cryo-Geyser Eruption, Whiteout Polar Blizzard, Permafrost Crevasse Quake</em>; Final Events: <em>Flash-Freeze Polar Vortex, Shattering Iceberg Collapse, Frost-Stalker Pack Hunt, Subzero Cryo-Barrier Collapse</em>.
              </li>
              <li>
                <strong>Tropical Jungle:</strong> High-density encounters (1.75&times; rate, 2.25&times; predator weight); hazards (<em>Blood-Leech Mire</em>, <em>Tracker Jackers</em>, <em>Hallucinogenic Canopy Spore Cloud</em>, <em>Poison-Dart Frog Hollow &amp; Belladonna</em>); expanded wildlife pool featuring <em>Emerald Pit Vipers, Golden Bushmasters, Coral Cobras, Fer-de-Lance, Peccaries, Black Caimans, Giant Green Anacondas, Jungle Ocelots, Black Jaguars, Saltwater Crocodiles, Silverback Mutt-Apes, &amp; Harpy Eagle-Mutts</em>; Blood Moon apex: <strong>Shadow Panther</strong>; Arena Events: <em>Carnivorous Vine Tangling, Bioluminescent Spore Bloom, Flash Monsoon Surge, Piranha Flood-Tide, Blood-Rain Fever Miasma, Army Ant Swarm March</em>; Final Events: <em>Canopy Wildfire Ring, Blood-Tide Jungle Deluge, Strangler Vine Overgrowth, Apex Stalker Mutts</em>.
              </li>
              <li>
                <strong>Shattered Urban Ruins:</strong> Industrial hazards (<em>Electrified Floor Collapse</em>, <em>Automated Capitol Sentry Turret</em>, <em>Corrupted Capitol Siren Broadcast</em>, <em>Leaking Chemical Ration Crate</em>); urban wildlife including <em>Plague Rat Swarms, Rabid Alley Hounds, Toxic Drain Vipers, Junkyard Hounds, Tunnel Boars, Alley Mutts, Armored Sewer Gators, Mastiff Alphas, &amp; Mutated Ruins Grizzlies</em>; Blood Moon apex: <strong>Dire Wolf</strong>; Arena Events: <em>Gas Main Firestorm, Skyscraper Structural Collapse, Shattered Glass Downdraft, Toxic Chemical Smog, Live Power Grid Arc-Storm, Subway Tunnel Cave-In, Peacekeeper Drone Sweep</em>; Final Events: <em>Demolition Countdown, Blackout &amp; Peacekeeper Hunter Drones, Corrosive Chlorine Lockdown, Steel-Jaw Hound Mutts</em>.
              </li>
            </ul>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Bloodbath, Combat, Hatreds &amp; Critical Injuries
            </h3>
            <p>
              Before the gong sounds, tributes rise onto their podiums around the Cornucopia for a 3-2-1 countdown—each tribute has a 0.5% chance to step off early and detonate their podium landmine. <strong>The Bloodbath</strong> is tracked as an active Cornucopia event on the Live Arena Map (highlighted in red with Feast visuals). At the Bloodbath, fighters facing each other have a 50% chance to begin unarmed (higher Dexterity gets a weapon first; unarmed fighters grab a weapon after Round 1). Swipers have a 25% chance to miss grabbing a weapon and an independent 25% chance to snatch bandages. Stepping on any landmine gives each carried item a 50% chance to be destroyed before anyone can loot it.
            </p>
            <p>
              Combat Score equals a tribute&apos;s governing stat plus Weapon Tier (0–5) plus Armor Tier (0–4), with ally bonuses in outnumbered fights. Outnumbered odds spotlights are evaluated strictly when combat begins. In outnumbered N-vs-1 fights, each attacker has an (N &minus; 1)% chance of accidental friendly fire (doubled per insanity injury), wounding (75%) or killing (25%) an ally and potentially sparking hatreds based on morality. Hatreds (prioritized by murdered lover, pre-game rivalry, betrayal, then other grudges) halve team-persuasion odds (1/4 for a teammate&apos;s murdered partner, impossible for a leader or temporary leader&apos;s murdered partner), spark resentment toward leaders who let hated tributes join, guarantee no sparing, and dictate combat pairings and target focus. Outnumbered neutral or evil non-leaders may try to defect before combat—if turned away, a 3-way fight erupts.
            </p>
            <p>
              Fleeing tributes face a 1% chance of running toward a cliff, ravine, or dome barrier (an Intelligence check stops them to stand and fight; failing is fatal). Fleeing Dexterity 3–4 tributes caught in a chase may climb a nearby biome feature—creating a high-ground standoff that can carry from Day into Night, where watchers may stay, leave, or get ambushed by passing groups. When chasing an escaping foe, Brave tributes always turn back to help allies, Cowards never do, and Neutral-courage tributes return based on morality (75% Good, 50% Neutral, 25% Evil).
            </p>
            <p>
              Three untreated critical injuries cause death—unless only one tribute remains, in which case the Gamemakers intervene 90% of the time (10% chance they are too late). Ointment cures poison and antibiotics cure illnesses and infections (excluding hypothermia). Illness odds from untreated water (0.5 gal = 5%, 1 gal = 10%) and raw meat (scaling per lb eaten) are proportional to the amount consumed. Tributes who have bandages also carry sleeping syrup: before The Feast, an Intelligence 2+ partner can drug a twice-injured romantic partner&apos;s food to keep them safely back at camp. Otherwise, a solo tribute with 2+ critical injuries—or an entire team where <em>every</em> member has 2+ critical injuries—can decide out of desperation to rush The Feast strictly to <strong>swipe</strong> supplies (never to fight), with odds governed by the decision-maker&apos;s courage: <strong>25% Cowardly</strong>, <strong>50% Neutral</strong>, or <strong>75% Brave</strong>.
            </p>
            <p>
              Tributes suffering a third critical injury from insanity during combat have a mental break and beg for death instead of mercy. Suicidal tributes at the end of an arena event return into the hazard; teamed suicidal tributes have a 50% chance to ask an ally (or romantic partner) to kill them via a Charisma persuasion check. After all combat concludes (or when separated teammates regroup), surviving allies (based on morality) may honor a fallen partner or teammate with biome-appropriate memorials—even without access to their body—offering a chance to calm insanity and earn a sponsor spotlight.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Camp Guards, Stealth, Sabotage &amp; Alliances
            </h3>
            <p>
              Teams form before the Bloodbath (unless Custom Starting Teams are set) with leaders elected via Charisma-weighted raffles. In an All-Star Victor Quell, returning champions display golden crowns and win counts, and <strong>Victor Quell Auto-Rivalries</strong> automatically spark dramatic cross-district feuds among returning legends. During the Day, weapon crafters, critically injured members (with 2 injuries), and minimum camp guards stay back to defend camp and traps—except when more than half of a team has 2 critical injuries, in which case randomly chosen twice-injured members head out to hunt until at least half the team (rounding up for odd team sizes) is hunting, while weapon crafters always remain exempt. Large teams (8+) split into hunting subgroups, and newly merged teams immediately reorganize into updated hunting parties for the remainder of the phase. Defeating camp defenders loots the team&apos;s supplies; defeating a hunting party loots only weapons and armor.
            </p>
            <p>
              Ranged attackers discovering a mined camp can pass an Intelligence check to detonate the mines from afar—wiping out camp supplies, giving guards a 1/3 chance each to die, suffer a wound, or escape unharmed, and leaving the saboteur with partial hearing loss (halving their ability to spot sneaking enemies). Solo Intelligence 3–4 tributes with a critical injury can camouflage themselves (halving encounter rates and quadrupling stealth while hidden). Desperate solo tributes avoiding an occupied camp can attempt Foxface-style skimming—taking a single item (1 lb food, 0.5 gal water, or 1 medical item) at double stealth odds.
            </p>
            <p>
              Separated teammates do not suffer psychological shock from an ally&apos;s death or share urgent supplies until regrouping. Night brings romances, stackable secret affairs (including +1 popularity spotlights for lying about an affair), breakups, mutinies, and betrayals (where participating romantic partners also earn the betrayal spotlight)—plus daytime camp supply thefts by opportunists left behind at camp. Hatreds increase betrayal odds and unlock specific betrayal options even for Good tributes.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Weather, Blood Moon, Sponsors &amp; Gamemaker Mode
            </h3>
            <p>
              Tributes brave Rain (+5% stealth by day, halving fire-making odds at night), Thunderstorms, Heatwaves, Freezing Nights (50% chance of hypothermia without a fire), and Fog (cuts tribute encounter and hunting odds in half; configurable via the Weather Event Chance variable). In the <strong>Frozen Tundra</strong>, Rain is replaced by <strong>Snowfall</strong> (adding daytime stealth/hunting drag and chill risk for weakened uncloaked tributes) and Thunderstorms become punishing <strong>Hailstorms</strong> (with lethal hailstone strikes instead of lightning, able to overlap with Freezing Nights). Insane tributes are twice as likely to act out during fog, thunderstorms, or hailstorms. Luck-based events—good vs. bad random encounters, regional arena event odds, item drops, and storm strike odds—are governed by Karma (good deeds minus bad deeds, starting neutral at the equivalent of +2 luck and shifting by &plusmn;1 for every 2 net good or bad deeds).
            </p>
            <p>
              <strong>Blood Moon</strong> (1% default chance each Night, configurable in Game Variables): doubles insanity gains, tribute encounters, random encounters, seduction, horniness, and betrayal rates; forces all random encounters to be bad; makes animal calm checks impossible (all wildlife is maximally aggressive); shifts every tribute&apos;s effective morality darker (Good &rarr; Neutral, Neutral &rarr; Evil, Evil &rarr; Ruthless); and unleashes biome apex predators—<strong>Dire Wolves</strong> (Classic, Tundra, Ruins), <strong>Dire Jackals</strong> (Scorched Desert), or <strong>Shadow Panthers</strong> (Tropical Jungle)—each with Combat Score 8, treated as a party of 3 for flee decisions, twice as likely as large wildlife, yielding 65 lbs of meat if slain, and crediting every living team member for <strong>Dire Slayer</strong>.
            </p>
            <p>
              Popularity builds a tribute&apos;s Capitol sponsor fund toward the donation threshold (60 by default, or 100 with Pre-Game Training enabled, scaling to 1.5&times; for Tier 3 gear, 2&times; for Tier 4 gear, and 4&times; for a Trident). Rivalries also spill outside combat via Pre-Game Interview smears (logged under Sponsor with a red icon), daytime trap sabotage, and bold sponsor parachute theft. Rare mid-game twists—and manual <strong>Gamemaker Mode</strong> tools—include <strong>Capitol Bounties</strong> (2% default chance each Day via the <strong>Capitol Bounty odds</strong> Game Variable; triggered by Kill Leaders, Despised Outcasts, Capitol Defiance / Interview Disgrace, Slayers of a Capitol Darling, Passive/Camping Tributes, or Rule-Breakers who survive 2+ arena events unscathed or steal a sponsor parachute: 2&times; teammate betrayal risk, halved alliance persuasion odds, reduced sparing odds, plus <strong>+5 popularity and sponsor funds equal to the donation threshold</strong>—escalating by <strong>+50% sponsor funds</strong> if unclaimed after 2 days!) and <strong>Tracker Drone Sweeps</strong> (stripping camouflage and spiking encounter odds). Enable <strong>Gamemaker Mode</strong> on the setup screen to stack multiple overlapping weather events, queue biome Arena Events or targeted Random Encounters, place Capitol Bounties, launch Tracker Sweeps, drop specific Tier 2–5 weapons or Tier 2–4 armor via Sponsor Parachutes, override Training Scores live, or dictate the Two-Victor Rule decree.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Audio, Chronicle Filters, Badges, Achievements, Themes &amp; Hall of Fame
            </h3>
            <p>
              Toggle procedural Web Audio SFX &amp; Biome Ambience from the header—seamless natural soundscapes adapt quietly to each biome and intensify during Blood Moons and major Arena Events. Fallen Tributes pages fire an exact cannon shot for every fallen tribute (immediately silenced if you navigate away), and Capitol Gamemaker announcements play a dedicated sky-speaker chime. Filter the Arena Chronicle across dedicated categories (<strong>Arena Event</strong>, <strong>Combat</strong>, <strong>Wildlife</strong>, <strong>Weather</strong>, <strong>Romance</strong>, <strong>Betrayal</strong>, <strong>Gamemaker</strong>, <strong>Alliance</strong>, <strong>Medical</strong>, <strong>Hazard</strong>, <strong>Supplies</strong>, <strong>Sponsor</strong>, and <strong>Movement</strong>), use <strong>Hide Food &amp; Water</strong>, or toggle <strong>Key Moments Only</strong>.
            </p>
            <p>
              Tribute mastery icons denote career honors at a glance: a <strong>Gold Crown</strong> marks a Past Victor, a <strong>Fiery Flame</strong> marks a Victor Quell Champion, a <strong>Violet Star</strong> marks an Inducted Hall of Fame Legend, and an <strong>Emerald Award</strong> marks a tribute who has earned all 51 Tribute Badges. Open <strong>Achievements</strong> to track all 101 User Achievements, <strong>Export/Import</strong> your achievement progress as JSON across devices, and customize the entire site&apos;s color palette and typography across <strong>40 Website Themes</strong>—including the default <em>The Hunger Games</em> theme, <strong>8 Holiday Themes</strong> (unlocked by default and auto-equipped on their holiday), and <strong>31 Achievement-Unlocked Themes</strong> spanning Districts 1–13, Capitol, Gamemakers, the book series, all 5 Arena Biomes, the 4 Seasons, 8-Bit, Minimalist, and Sci-Fi.
            </p>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#2A3441] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
