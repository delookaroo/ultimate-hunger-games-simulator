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
              Each tribute (1 to 8 per district across 12 districts, or 13 with District 13 enabled) starts with 8 stat points distributed across Strength, Dexterity, Intelligence, and Charisma (0 to 4 each, or custom totals if unlocked). Optional portraits and opt-in Pre-Game Relationships &amp; Rivalries (Allies, Romantic Couples, and Bitter Rivals) can be configured on the setup screen. Initial Strength versus Dexterity permanently determines weapon preference. Critical injuries can temporarily lower Strength and Dexterity down to -4, and Intelligence and Charisma down to -2.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Combat, Chase Returns &amp; Critical Injuries
            </h3>
            <p>
              Combat Score equals a tribute&apos;s governing stat plus Weapon Tier (0–5) plus Armor Tier (0–4), with ally bonuses in outnumbered fights. When a tribute chases an escaping foe and gets separated from allies, Brave tributes always turn back to help, Cowards never do, and Neutral-courage tributes return based on morality (75% Good, 50% Neutral, 25% Evil). Turning back to help counts as a good deed; abandoning allies counts as a bad deed.
            </p>
            <p>
              Three untreated critical injuries (wounds, infections, illnesses, hypothermia, starvation, dehydration, or insanity) result in death—unless only one tribute remains, in which case the Gamemakers intervene with emergency medical rescue 90% of the time (10% chance they fail to arrive in time). If all remaining tributes die from three critical injuries simultaneously, no victor emerges. Ointment and antibiotics can be found in item encounters or sponsored to cure wounds and illnesses.
            </p>
            <p>
              Tributes suffering a third critical injury from insanity during combat experience a mental break and beg for death instead of mercy (using standard sparing odds). Suicidal tributes at the end of an arena event return into the hazard; teamed suicidal tributes have a 50% chance to ask an ally (or romantic partner) to kill them via a Charisma persuasion check (Good romantic partners refuse; Neutral romantic partners and Good non-partner allies halve persuasion odds).
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Alliances, Romance &amp; Betrayal
            </h3>
            <p>
              Teams form before the Bloodbath with leaders elected via Charisma-weighted raffles. Every night, teammates may form romances, start stackable secret affairs (tracked in Arena Standings), break up (influenced by good and bad deeds), or attempt betrayals (nightlock poisoning, stealth assassinations, executions, and mutinies). Tributes who loot nightlock berries from a deceased or betrayed teammate recognize the berries and will not eat them.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Weather, Sponsors &amp; Arena Events
            </h3>
            <p>
              Tributes navigate four regions (Cornucopia, Forest, Field, Lake), craft gear by Intelligence, forage food and water, and brave Rain, Thunderstorms, Heatwaves, Freezing Nights (50% chance of hypothermia without a fire), and Fog (5% chance each Day and Night; stacks with all other weather and cuts tribute encounter odds in half).
            </p>
            <p>
              Popularity builds a tribute&apos;s Capitol sponsor fund toward the donation threshold (60 by default, scaling to 1.5× for Tier 3 gear, 2× for Tier 4 gear, and 4× for a Trident). Dramatic moments—winning outnumbered fights, avenging a romantic partner, heroic turn-back rescues, exposed affairs, and lethal betrayals—earn a Capitol Sponsor Spotlight (+3 Popularity). Mid-game events include The Feast (Cornucopia supply restock) and regional hazards, culminating in a Final Event that forces all survivors onto the Cornucopia.
            </p>
          </section>

          <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Trophies, Inspector &amp; Multi-Game Seasons
            </h3>
            <p>
              During a game, use the Live Arena Map, category and search filters, Tribute Spotlight, fast-forward controls, and clickable Tribute Inspector to follow the action. After the finale, explore each tribute&apos;s Story Recap, the interactive Relationship &amp; Kill Graph, Full Chronicle (.txt) export, end-of-game trophies (including Silver Tongue, Heartbreaker, and Guardian Angel), and the Multi-Game Season Leaderboard.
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
