// The checklist page's wording: every check in src/config/checks.ts, asked as
// a question about your own post. Keyed by check name; tests/checklist.test.ts
// fails when a check has no question here, or the other way round.
export interface ChecklistItem {
  ask: string;
  /** When the check can be skipped. Absent: it always applies. */
  skip?: string;
}

export const CHECKLIST: Record<string, ChecklistItem> = {
  'Specific image': { ask: 'Does the image alone give a specific benefit, offer, question, news or surprise?' },
  'Specific first line': { ask: 'Does the first line of the caption do the same without the rest?' },
  'Named subject': { ask: 'Do you name the product, offer, campaign or event in words?' },
  'Concrete fact': { ask: 'Is there one detail a reader could check, such as a price, date, material or feature?' },
  'Focal point': { ask: 'Is one subject or headline clearly the biggest or boldest thing in the image?' },
  'Readable image text': { ask: 'Can you read all the text you added to the image on a phone?', skip: 'You added no text to the image' },
  'Shows the subject': { ask: 'Does the image show what the post is about, and not only a mood or a season?' },
  'Own words': { ask: 'Is there a sentence a competitor could not post unchanged?' },
  Spelling: { ask: 'Is everything spelled right, in the caption and in the image?' },
  'Caption structure': { ask: 'Is a longer caption split up with line breaks or a list?', skip: 'The caption is under 40 words' },
  'Clear ask': { ask: 'Do you ask the reader to do something, or to reply?' },
  'Specific ask': { ask: 'Does the ask say exactly what to do and about what, beyond "shop now" or "link in bio"?', skip: 'There is no ask' },
  'Name in image': { ask: 'Can people read your name or logo in the first image?' },
  'Recognizable product': { ask: 'Would people know it is yours without the handle, from the packaging, store, mascot or a marked product?' },
  'Name in caption': { ask: 'Is your brand name written in the caption, outside tags and mentions?' },
  'Image and caption agree': { ask: 'Are the image and the caption free of claims that contradict each other?' },
  'Offer terms': { ask: 'Does the offer give its limit, or say where the terms are?', skip: 'There is no offer' },
  'Backed urgency': { ask: 'Does any urgency come with a date, a quantity or a reason? Pass if there is no urgency.' },
  'Fills the frame': { ask: 'Does the image fill the frame, with no bars at the edges?' },
  'No outside watermark': { ask: "Is the image free of other apps' watermarks?" },
  'Nothing cut off': { ask: 'Are the text and the main subject fully inside the frame?' },
};
