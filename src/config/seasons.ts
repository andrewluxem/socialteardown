// The retail seasons that have a page. One permanent address per season,
// reused every year, so links to it keep counting. The nightly board file
// lists a season's posts (season_posts); the scorer's scoring/seasons.py holds
// the words and dates that pick them. Add a season here before it does.
export interface Edition {
  year: number;
  /** First and last posting day counted, in Mountain Time. */
  from: string;
  to: string;
}

export interface Season {
  key: string;
  slug: string;
  name: string;
  /** What a caption has to say to be listed, in plain words. */
  words: string;
  /** Oldest first. */
  editions: [Edition, ...Edition[]];
}

export const SEASONS: Season[] = [
  {
    key: 'valentines-day',
    slug: 'valentines-day-instagram-posts',
    name: "Valentine's Day",
    words: "Valentine's, Galentine's or V-Day",
    editions: [{ year: 2027, from: '2027-01-01', to: '2027-02-14' }],
  },
];

export const SEASON_KEYS = SEASONS.map((s) => s.key);
