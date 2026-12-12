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
              Tributes, Stats &amp; Pre-Game Setup
            </h3>
            <p>
              Each tribute (1 to 8 per district across 12 districts, or 13 with District 13 enabled) starts with 8 stat points distributed across Strength, Dexterity, Intelligence, and Charisma (0 to 4 each, or custom totals if unlocked). Optional portraits, Custom Starting Teams (which lock in alliances instead of random pre-game teams), and opt-in Pre-Game Relationships &amp; Rivalries (Allies, Romantic Couples, and Bitter Rivals) can be configured on the setup screen. Initial Strength versus Dexterity permanently determines weapon preference. Critical injuries can temporarily lower Strength and Dexterity down to -4, and Intelligence and Charisma down to -2.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Bloodbath, Combat, Hatreds &amp; Critical Injuries
            </h3>
            <p>
              Before the gong sounds, tributes rise onto their podiums around the Cornucopia for a 3-2-1 countdown—each tribute has a 0.5% chance to step off early and detonate their podium landmine. At the Bloodbath, fighters facing each other have a 50% chance to begin unarmed (higher Dexterity gets a weapon first; unarmed fighters grab a weapon after Round 1). Swipers have a 25% chance to miss grabbing a weapon and an independent 25% chance to snatch bandages.
            </p>
            <p>
              Combat Score equals a tribute&apos;s governing stat plus Weapon Tier (0–5) plus Armor Tier (0–4), with ally bonuses in outnumbered fights. In outnumbered N-vs-1 fights, each attacker has an (N − 1)% chance of accidental friendly fire (doubled per insanity injury), wounding (75%) or killing (25%) an ally and potentially sparking hatreds based on morality. Hatreds (prioritized by murdered lover, pre-game rivalry, betrayal, then other grudges) halve team-persuasion odds (1/4 for a teammate&apos;s murdered partner, impossible for a leader or temporary leader&apos;s murdered partner), spark resentment toward leaders who let hated tributes join, guarantee no sparing, and dictate combat pairings and target focus. Outnumbered neutral or evil non-leaders may try to defect before combat—if turned away, a 3-way fight erupts.
            </p>
            <p>
              Fleeing tributes face a 1% chance of running toward a cliff, ravine, or dome barrier (an Intelligence check stops them to stand and fight; failing is fatal). Fleeing Dexterity 3–4 tributes caught in a chase may climb a nearby tree—creating a high-ground standoff that can carry from Day into Night, where watchers may stay, leave, or get ambushed by passing groups. When chasing an escaping foe, Brave tributes always turn back to help allies, Cowards never do, and Neutral-courage tributes return based on morality (75% Good, 50% Neutral, 25% Evil).
            </p>
            <p>
              Three untreated critical injuries cause death—unless only one tribute remains, in which case the Gamemakers intervene 90% of the time (10% chance they are too late). Ointment cures poison and antibiotics cure illnesses and infections (excluding hypothermia). Illness odds from untreated water (0.5 gal = 5%, 1 gal = 10%) and raw meat (scaling per lb eaten) are proportional to the amount consumed. Tributes who have bandages also carry sleeping syrup: before The Feast, an Intelligence 2+ partner can drug a twice-injured romantic partner&apos;s food to keep them safely back at camp, while a solo tribute or full team where everyone has two critical injuries has a desperation chance to rush The Feast strictly to swipe supplies.
            </p>
            <p>
              Tributes suffering a third critical injury from insanity during combat have a mental break and beg for death instead of mercy. Suicidal tributes at the end of an arena event return into the hazard; teamed suicidal tributes have a 50% chance to ask an ally (or romantic partner) to kill them via a Charisma persuasion check. After all combat concludes (or when separated teammates regroup), surviving allies (based on morality) may honor a fallen partner or teammate with flowers, stone cairns, or quiet memorials—even without access to their body (such as after fleeing, being separated, or deaths like cliffs, acidic fog, flames, or the barrier dome that leave the body unreachable and unlootable)—offering a chance to calm insanity and earn a sponsor spotlight.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Camp Guards, Stealth, Sabotage &amp; Alliances
            </h3>
            <p>
              Teams form before the Bloodbath (unless Custom Starting Teams are set) with leaders elected via Charisma-weighted raffles. During the Day, weapon crafters, critically injured members (with 2 injuries), and minimum camp guards stay back to defend camp and traps, while large teams (8+) split into hunting subgroups for both Day and Night encounters. Defeating camp defenders loots the team&apos;s supplies; defeating a hunting party loots only weapons and armor.
            </p>
            <p>
              Ranged attackers discovering a mined camp can pass an Intelligence check to detonate the mines from afar—wiping out camp supplies, giving guards a 1/3 chance each to die, suffer a wound, or escape unharmed, and leaving the saboteur with partial hearing loss (halving their ability to spot sneaking enemies). Solo Intelligence 3–4 tributes with a critical injury can camouflage themselves (halving encounter rates and quadrupling stealth while hidden). Desperate solo tributes avoiding an occupied camp can attempt Foxface-style skimming—taking a single item (1 lb food, 0.5 gal water, or 1 medical item) at double stealth odds.
            </p>
            <p>
              Separated teammates do not suffer psychological shock from an ally&apos;s death or share urgent supplies until regrouping. Night brings romances, stackable secret affairs, breakups, mutinies, and betrayals—plus daytime camp supply thefts by opportunists left behind at camp. Hatreds increase betrayal odds and unlock specific betrayal options even for Good tributes.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Weather, Hazards, Sponsors &amp; Arena Events
            </h3>
            <p>
              Tributes navigate four regions (Cornucopia, Forest, Field, Lake), craft gear by Intelligence, forage food and water, and brave Rain (which halves fire-making odds at night), Thunderstorms, Heatwaves, Freezing Nights (50% chance of hypothermia without a fire), and Fog (5% chance each Day and Night; stacks with other weather and cuts tribute encounter and hunting odds in half). Insane tributes are twice as likely to act out during fog or thunderstorms. Luck-based events—good vs. bad random encounters, regional arena event odds, item drops, and lightning strike odds—are governed by Karma (good deeds minus bad deeds, starting neutral at the equivalent of +2 luck and shifting by ±1 for every 2 net good or bad deeds). Random encounters also include venomous snakes, aggressive boars, bears, and rare quicksand pits (where allies can attempt Strength rescues).
            </p>
            <p>
              Popularity builds a tribute&apos;s Capitol sponsor fund toward the donation threshold (60 by default, scaling to 1.5× for Tier 3 gear, 2× for Tier 4 gear, and 4× for a Trident). Dramatic moments earn a Capitol Sponsor Spotlight (+3 Popularity and fund, scaling higher for outnumbered wins—including +3 for affairs to both partners and +3 for surviving after a lover&apos;s self-sacrifice; romantic couples also earn +2 for surviving fights together and +1 for tending each other&apos;s wounds). Once 25% or fewer of the starting tributes remain, each Day has a 50% chance for a Gamemaker rule change allowing two victors from the same district if two tributes from the same district are in a romance (or 10% if any other romantic couple is on the same team; 50% chance it is honored at the final two, or revoked—doubling odds of a two-victor defiance attempt). Mid-game events include The Feast and regional hazards, culminating in a Final Event—and if a foe falls into mutts or piranha-infested floodwaters, surviving winners may deliver a mercy kill for a +1 spotlight.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Trophies, Inspector &amp; Multi-Game Seasons
            </h3>
            <p>
              During a game, use the Live Arena Map, category and search filters, Tribute Spotlight, fast-forward controls, and clickable Tribute Inspector to follow the action. After the finale, explore each tribute&apos;s Story Recap, the interactive Relationship &amp; Kill Graph, Full Chronicle (.txt) export, end-of-game trophies (including Silver Tongue, Heartbreaker, Saint, and Sinner), and the Multi-Game Season Leaderboard.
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
