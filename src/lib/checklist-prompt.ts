// The checklist as a prompt to paste into any AI assistant.
import { CHECK_COUNT, CHECKS } from '../config/checks';
import { CHECKLIST } from '../config/checklist';
import { DIMENSION_KEYS, DIMENSIONS, TOTAL_MAX } from '../config/rubric';

export function checklistPrompt(): string {
  let n = 0;
  const parts = DIMENSION_KEYS.map((k) => {
    const lines = CHECKS[k].map((c) => {
      const { skip } = CHECKLIST[c.name]!;
      return `${++n}. ${c.name}. Pass: ${c.passes} Fail: ${c.fails}${skip ? ` Skip when: ${skip.charAt(0).toLowerCase()}${skip.slice(1)}.` : ''}`;
    });
    return `${DIMENSIONS[k]}\n${lines.join('\n')}`;
  });
  return `Check an Instagram post before I publish it. I will give you the image (or the first slide or reel cover) and the full caption. If either is missing, ask for it first. Also ask for the brand name if you cannot tell.

Answer each of the ${CHECK_COUNT} checks with pass, fail or skip, and one short reason that quotes the caption or says what is in the image. Judge only what you can see. If you cannot tell, say so and do not guess.

${parts.join('\n\n')}

Then score each of the ${DIMENSION_KEYS.length} parts from 1 to 5 by the share of its checks that passed, leaving out skipped ones: all is 5, three quarters or more is 4, half or more is 3, fewer is 2, none is 1. With no ask, Call to action is 1. Add them up for a total out of ${TOTAL_MAX}.

Finish with the three changes that would help most, each with a rewritten line or a specific change to the image.`;
}
