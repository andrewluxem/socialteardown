// The public name and plain-language rule of every check, in codebook order.
// The methodology page lists them. The scorer maps its own check ids to these
// names; ids never appear in this repo or on the site.
import type { DimensionKey } from './rubric';

export interface PublicCheck {
  name: string;
  passes: string;
  fails: string;
}

export const CHECKS: Record<DimensionKey, readonly PublicCheck[]> = {
  hook: [
    {
      name: 'Specific image',
      passes: 'The image by itself, including any text on it, gives a specific benefit, offer, question, news or surprise.',
      fails: 'It only shows or names a topic, a product or a season.',
    },
    {
      name: 'Specific first line',
      passes: 'The first caption line by itself does the same.',
      fails: 'It only names a topic or product, or is a greeting.',
    },
  ],
  clarity: [
    {
      name: 'Named subject',
      passes: 'A product, offer, campaign, cause or brand event is named in words. A plain product word, such as clogs or pajamas, is enough.',
      fails: 'A viewer has to guess, or only a holiday, a season or gifts in general are named.',
    },
    {
      name: 'Concrete fact',
      passes: 'There is a checkable detail, such as a price, date, material or feature.',
      fails: 'There is only general praise or mood.',
    },
  ],
  visual_hierarchy: [
    {
      name: 'Focal point',
      passes: 'One subject or headline is clearly the largest or highest contrast element.',
      fails: 'It is a busy scene, a grid of equal items or a block of text.',
    },
    {
      name: 'Readable image text',
      passes: 'All added text that carries the message reads easily at phone width. Print on a product, its packaging or a store sign does not count. Skipped when there is no added text.',
      fails: 'Any of it is too small or too faint.',
    },
    {
      name: 'Shows the subject',
      passes: "The image shows what the post is about: the product, place, person or event. In a holiday greeting, the brand's own store, mascot, team or products count.",
      fails: "It is a generic seasonal scene, decoration or a text card, with nothing of the brand's own.",
    },
  ],
  copy_voice: [
    {
      name: 'Own words',
      passes: "At least one sentence would not fit a competitor's post unchanged.",
      fails: 'All of it is stock retail phrasing, or there is no caption.',
    },
    {
      name: 'Spelling',
      passes: 'No confirmed spelling errors in the caption or the added image text, allowing brand names and slang.',
      fails: 'One or more are confirmed.',
    },
    {
      name: 'Caption structure',
      passes: 'Longer captions use line breaks or a list. Skipped under 40 words.',
      fails: '40 or more words run in one block.',
    },
  ],
  cta: [
    {
      name: 'Clear ask',
      passes: 'The post asks for an action or a reply.',
      fails: 'There is no ask anywhere, or only a rhetorical question. The dimension then scores 1.',
    },
    {
      name: 'Specific ask',
      passes: 'The ask names the exact action and what it is about. Skipped when there is no ask.',
      fails: '"Shop now" or "link in bio" stands alone.',
    },
  ],
  brand_recognizability: [
    {
      name: 'Name in image',
      passes: 'The name or logo is readable in the first image.',
      fails: 'It is absent or illegible.',
    },
    {
      name: 'Recognizable product',
      passes: "Something is recognizable as this brand's without the handle: packaging, a store, a mascot or a marked product. A partly hidden mark counts when the brand can still be told from it.",
      fails: "The goods are unmarked, only other brands' products show, or there is only a name or logo that is not on a product, its packaging or a store.",
    },
    {
      name: 'Name in caption',
      passes: 'The brand name, or a common short form, is written in the caption outside tags and mentions.',
      fails: 'It is not, or the word is used in its ordinary sense.',
    },
  ],
  trust: [
    {
      name: 'Image and caption agree',
      passes: 'No price, date, product or offer in the image contradicts the caption. Showing something the caption does not mention, or not showing something it does, is not a contradiction. Nor is an item that may be one of a set or of a multi-image post.',
      fails: 'They make claims about the same price, date, product or offer that cannot both be true, such as 30% off in one and 20% off in the other.',
    },
    {
      name: 'Offer terms',
      passes: 'An offer states a limit or where to find the terms. Skipped when there is no offer.',
      fails: 'An offer has neither.',
    },
    {
      name: 'Backed urgency',
      passes: 'Any urgency comes with a date, quantity or reason, or there is none.',
      fails: '"Last chance" or "limited time" has nothing behind it.',
    },
  ],
  technical_hygiene: [
    {
      name: 'Fills the frame',
      passes: 'The image fills its frame. Rounded corners alone pass.',
      fails: 'Letterbox or pillarbox bars show.',
    },
    {
      name: 'No outside watermark',
      passes: "No other platform's or editing app's mark is visible.",
      fails: 'One is visible.',
    },
    {
      name: 'Nothing cut off',
      passes: 'Text and the main subject sit fully in frame, apart from deliberate crops.',
      fails: 'The edge cuts off text or a key part of the subject.',
    },
  ],
};

export const CHECK_COUNT = Object.values(CHECKS).reduce((n, list) => n + list.length, 0);
