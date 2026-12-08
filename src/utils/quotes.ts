export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  {
    text: 'Success is the product of daily habits—not once-in-a-lifetime transformations.',
    author: 'James Clear',
  },
  {
    text: 'Never miss twice. Missing once is an accident; missing twice is the start of a new habit.',
    author: 'James Clear',
  },
  {
    text: 'Amateurs sit and wait for inspiration, the rest of us just get up and go to work.',
    author: 'Stephen King',
  },
  {
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
  },
  {
    text: 'You do not rise to the level of your goals. You fall to the level of your systems.',
    author: 'James Clear',
  },
  {
    text: 'It does not matter how slowly you go as long as you do not stop.',
    author: 'Confucius',
  },
  {
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
  },
  {
    text: 'Action is the foundational key to all success.',
    author: 'Pablo Picasso',
  },
  {
    text: 'Luck is what happens when preparation meets opportunity.',
    author: 'Seneca',
  },
  {
    text: 'The secret of getting ahead is getting started.',
    author: 'Mark Twain',
  },
  {
    text: 'Every expert was once a beginner who refused to quit.',
    author: 'Anonymous',
  },
  {
    text: 'Focus on being productive instead of busy.',
    author: 'Tim Ferriss',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    author: 'Will Durant',
  },
  {
    text: 'Do what you can, with what you have, where you are.',
    author: 'Theodore Roosevelt',
  },
  {
    text: 'A little progress each day adds up to big results.',
    author: 'Satya Nani',
  },
  {
    text: 'Consistency is what transforms average into excellence.',
    author: 'Anonymous',
  },
];

export function getRandomQuoteIndex(excludeIndex?: number): number {
  if (QUOTES.length <= 1) return 0;
  let next = Math.floor(Math.random() * QUOTES.length);
  while (next === excludeIndex) {
    next = Math.floor(Math.random() * QUOTES.length);
  }
  return next;
}
