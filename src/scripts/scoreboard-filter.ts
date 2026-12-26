// Progressive enhancement for the scoreboard. Without JS every row shows and
// the controls stay hidden; with JS, rows are filtered via `hidden` and the
// stats, rank numbers and empty state are kept in sync.

export function initScoreboardFilters(root: ParentNode = document): void {
  const board = root.querySelector<HTMLElement>('[data-board]');
  if (!board) return;
  const controls = board.querySelector<HTMLElement>('[data-filters]');
  const rows = [...board.querySelectorAll<HTMLElement>('.row')];
  const chips = [...board.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const empty = board.querySelector<HTMLElement>('[data-empty]');
  const status = board.querySelector<HTMLElement>('[data-filter-status]');
  const setStat = (name: string, value: string) => {
    const el = root.querySelector<HTMLElement>(`[data-stat="${name}"]`);
    if (el) el.textContent = value;
  };
  const picked: Record<string, string> = { industry: 'all', format: 'all' };

  function apply(): void {
    let shown = 0;
    let sum = 0;
    let capped = 0;
    for (const row of rows) {
      row.hidden = !Object.entries(picked).every(([name, value]) => value === 'all' || row.dataset[name] === value);
      if (row.hidden) continue;
      shown++;
      sum += Number(row.dataset.total);
      if (row.dataset.capped === 'true') capped++;
      const rank = row.querySelector('[data-rank]');
      if (rank) rank.textContent = String(shown);
    }
    if (empty) empty.hidden = shown > 0;
    setStat('count', String(shown));
    setStat('avg', shown ? (sum / shown).toFixed(1) : '0.0');
    setStat('capped', String(capped));
    if (status) status.textContent = `${shown} of ${rows.length} posts shown`;
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const name = chip.dataset.filter!;
      picked[name] = chip.dataset.value!;
      for (const c of chips) if (c.dataset.filter === name) c.setAttribute('aria-pressed', String(c === chip));
      apply();
    });
  }
  if (controls) controls.hidden = false;
}
