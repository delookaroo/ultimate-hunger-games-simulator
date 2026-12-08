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

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[#CBD5E1] leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Tributes & Core Stats
            </h3>
            <p>
              Each tribute (1 to 8 per district across 12 districts, or 13 with District 13 enabled) starts with 8 stat points distributed across Strength, Dexterity, Intelligence, and Charisma (0 to 4 each). Initial Strength versus Dexterity permanently determines whether a tribute favors Strength weapons or Dexterity weapons. Critical injuries can temporarily lower Strength and Dexterity down to -4, and Intelligence and Charisma down to -2.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Combat, Weapons & Critical Injuries
            </h3>
            <p>
              Combat Score equals a tribute&apos;s governing combat stat plus Weapon Tier (0–5) plus Armor Tier (0–4). Outnumbered fights grant ally score bonuses. Surviving losers may be spared or executed by the winning solo tribute or team leader based on morality, charisma, and team size. Three critical injuries (wounds, infections, illnesses, starvation, dehydration, or insanity) result in death.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Alliances, Romance & Betrayal
            </h3>
            <p>
              Teams of up to 6 form before the Bloodbath with leaders elected via charisma-weighted raffles. Every night, teammates may form romances, cheat, or attempt betrayals (including nightlock poisoning, stealth assassinations, executions, and mutinies).
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#2A3441]">
            <h3 className="text-base font-semibold text-[#D4AF37]">
              Survival, Sponsors & Arena Finale
            </h3>
            <p>
              Tributes navigate four regions (Cornucopia, Forest, Field, Lake), craft gear by Intelligence, hunt food and water, purify supplies by campfire, and earn Capitol sponsor parachutes once their popularity-driven fund reaches the donation threshold (50 by default, scaling to 1.5× for Tier 3 gear, 2× for Tier 4 gear, and 4× for a Trident). During the Final Event window (by default Night 16 to Night 20), a Final Event drives all survivors onto the Cornucopia, trapping everyone there until the finale concludes.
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
