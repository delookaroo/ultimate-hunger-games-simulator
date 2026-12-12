import { LOCATION_NAMES, SimulationPage } from './types';

export function buildFullChronicleTxt(pages: SimulationPage[]): string {
  const lines: string[] = [
    '====================================================================',
    'ULTIMATE HUNGER GAMES SIMULATOR — FULL ARENA CHRONICLE',
    '====================================================================',
    '',
  ];

  const resultsPage = pages.find((p) => p.kind === 'results') ?? pages[pages.length - 1];
  if (resultsPage?.victors) {
    lines.push('OUTCOME');
    lines.push(
      resultsPage.victors.names.length === 0
        ? 'Victor: None'
        : `Victor${resultsPage.victors.names.length > 1 ? 's' : ''}: ${resultsPage.victors.names.join(', ')}`
    );
    lines.push(resultsPage.victors.resolutionText);
    lines.push('');
  }

  // Phase-by-phase chronicle
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (page.kind === 'results') continue;

    lines.push('--------------------------------------------------------------------');
    lines.push(`[Page ${i + 1}] ${page.title} — ${page.subtitle}`);
    lines.push('--------------------------------------------------------------------');

    if (page.kind === 'fallen') {
      const fallen = page.fallenThisCycle ?? [];
      if (fallen.length === 0) {
        lines.push('No tributes died during this cycle.');
      } else {
        for (const d of fallen) {
          lines.push(`  • ${d.name} (District ${d.district}) — ${d.causeOfDeath} [${d.phaseLabel}]`);
        }
      }
      for (const e of page.entries) {
        lines.push(`  ${e.text}`);
      }
      lines.push('');
      continue;
    }

    if (page.locationSections && page.locationSections.length > 0) {
      for (const e of page.introEntries ?? []) {
        lines.push(`  [${e.category.toUpperCase()}] ${e.text}`);
      }
      for (const sec of page.locationSections) {
        if (sec.entries.length === 0) continue;
        lines.push(`  -- ${LOCATION_NAMES[sec.location]} --`);
        for (const e of sec.entries) {
          lines.push(`    [${e.category.toUpperCase()}] ${e.text}`);
        }
      }
      for (const e of page.outroEntries ?? []) {
        lines.push(`  [${e.category.toUpperCase()}] ${e.text}`);
      }
    } else {
      for (const e of page.entries) {
        lines.push(`  [${e.category.toUpperCase()}] ${e.text}`);
      }
    }
    lines.push('');
  }

  // Final Standings & Summaries
  if (resultsPage) {
    lines.push('====================================================================');
    lines.push('FINAL STANDINGS & GAME SUMMARY');
    lines.push('====================================================================');
    lines.push('');

    const deaths = resultsPage.allDeathsOrdered ?? [];
    const total = resultsPage.rosterSnapshot.length;
    const deathMap = new Map(deaths.map((d) => [d.tributeId, d]));
    const victorSet = new Set(resultsPage.victors?.ids ?? []);

    const sortedStandings = [...resultsPage.rosterSnapshot].sort((a, b) => {
      const aWin = victorSet.has(a.id) ? 1 : 0;
      const bWin = victorSet.has(b.id) ? 1 : 0;
      if (aWin !== bWin) return bWin - aWin;
      const aOrd = deathMap.get(a.id)?.order ?? 0;
      const bOrd = deathMap.get(b.id)?.order ?? 0;
      return bOrd - aOrd;
    });

    lines.push('FINAL PLACEMENTS:');
    for (const t of sortedStandings) {
      const d = deathMap.get(t.id);
      const place = victorSet.has(t.id)
        ? 1
        : d
        ? Math.max(1, total - d.order + 1)
        : total;
      const fate = victorSet.has(t.id)
        ? 'VICTOR'
        : `${d?.causeOfDeath ?? t.causeOfDeath ?? 'Deceased'} (${d?.phaseLabel ?? 'Unknown'})`;
      lines.push(
        `  #${place} | ${t.name} (D${t.district}) | ${t.kills} kills | ${fate}`
      );
    }
    lines.push('');

    if ((resultsPage.allRomances ?? []).length > 0) {
      lines.push('ROMANCES & SECRET AFFAIRS:');
      for (const r of resultsPage.allRomances ?? []) {
        const tag = r.isSecretAffair ? ' [Secret Affair]' : '';
        const status = r.isCurrent
          ? 'Active at end'
          : `Ended (${r.endedPhaseLabel ?? '?'}): ${r.endedDetail ?? r.endedReason ?? 'Ended'}`;
        const membersLabel =
          r.allMemberNames && r.allMemberNames.length > 2
            ? r.allMemberNames
                .map((n, idx) => `${n} (D${r.allMemberDistricts?.[idx] ?? '?'})`)
                .join(' & ')
            : `${r.tributeAName} (D${r.districtA}) & ${r.tributeBName} (D${r.districtB})`;
        lines.push(
          `  • ${membersLabel}${tag} — Started ${r.startedPhaseLabel}; ${status}`
        );
        if (r.membershipEvents && r.membershipEvents.length > 0) {
          for (const ev of r.membershipEvents) {
            const action =
              ev.kind === 'joined'
                ? 'joined'
                : ev.kind === 'kicked_out'
                ? 'kicked out'
                : ev.kind === 'died'
                ? 'died'
                : 'left';
            lines.push(
              `      - [${ev.phaseLabel}] ${ev.tributeName} (D${ev.district}) ${action}${ev.detail ? ` (${ev.detail})` : ''}`
            );
          }
        }
      }
      lines.push('');
    }

    if ((resultsPage.allBetrayals ?? []).length > 0) {
      lines.push('BETRAYALS:');
      for (const b of resultsPage.allBetrayals ?? []) {
        lines.push(`  • [${b.phaseLabel}] ${b.summary}`);
      }
      lines.push('');
    }

    if ((resultsPage.allTrophies ?? []).length > 0) {
      lines.push('TROPHIES AWARDED:');
      for (const award of resultsPage.allTrophies ?? []) {
        const winners = award.winners
          .map((w) => `${w.tributeName} (D${w.district}, ${w.headlineStat})`)
          .join('; ');
        lines.push(`  • ${award.name} (${award.subtitle}): ${winners}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export function downloadChronicleTxt(pages: SimulationPage[], filename?: string): void {
  const content = buildFullChronicleTxt(pages);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename ?? `hunger-games-chronicle-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
