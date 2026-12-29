// Scores the checklist page as it is answered. Nothing leaves the browser.
import { BANDS, DIMENSION_KEYS, DIMENSIONS, SCORE_MAX, type DimensionKey } from '../config/rubric';
import { selfScore, type Answer } from '../lib/self-score';

export function initChecklist(root: ParentNode = document): void {
  const form = root.querySelector<HTMLFormElement>('[data-checklist]');
  const result = root.querySelector<HTMLElement>('[data-result]');
  if (!form || !result) return;
  const checks = [...form.querySelectorAll<HTMLElement>('[data-check]')];
  const total = result.querySelector<HTMLElement>('[data-total]')!;
  const verdict = result.querySelector<HTMLElement>('[data-verdict]')!;

  function update(): void {
    const answers = Object.fromEntries(DIMENSION_KEYS.map((k) => [k, [] as (Answer | undefined)[]])) as Record<DimensionKey, (Answer | undefined)[]>;
    for (const el of checks) {
      answers[el.dataset.check as DimensionKey].push(el.querySelector<HTMLInputElement>('input:checked')?.value as Answer | undefined);
    }
    const all = Object.values(answers).flat();
    const left = all.filter((a) => a === undefined).length;
    const score = selfScore(answers as Record<DimensionKey, Answer[]>);
    for (const k of DIMENSION_KEYS) {
      const el = form!.querySelector<HTMLElement>(`[data-dimension="${k}"]`)!;
      el.hidden = answers[k].includes(undefined);
      el.textContent = `${score.dimensions[k]}/${SCORE_MAX}`;
    }
    total.textContent = left ? '--' : String(score.total);
    if (left) verdict.textContent = left === all.length ? `Answer all ${all.length} checks to see it.` : `${left} ${left === 1 ? 'check' : 'checks'} left.`;
    else if (!score.weakest) verdict.textContent = 'Full marks. Post it.';
    else if (score.band === 'capped') verdict.textContent = `Fix ${DIMENSIONS[score.weakest]} before you post. A 1 there outweighs the total.`;
    else verdict.textContent = `${BANDS[score.band].label}. Fix first: ${DIMENSIONS[score.weakest]}, ${score.dimensions[score.weakest]} out of ${SCORE_MAX}.`;
  }

  for (const el of form.querySelectorAll<HTMLElement>('[data-answers]')) el.hidden = false;
  result.hidden = false;
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  result.querySelector('[data-reset]')?.addEventListener('click', () => {
    form.reset();
    update();
    form.scrollIntoView();
  });
  update();

  const prompt = root.querySelector<HTMLTextAreaElement>('#prompt-text');
  const copied = root.querySelector<HTMLElement>('[data-copy-status]');
  const row = root.querySelector<HTMLElement>('[data-copy-row]');
  if (!prompt || !copied || !row) return;
  row.hidden = false;
  row.querySelector('[data-copy]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.value);
      copied.textContent = 'Copied.';
    } catch {
      prompt.select();
      copied.textContent = 'Press Ctrl+C or Cmd+C to copy.';
    }
  });
}
