import { QUOTES, type Quote } from '../utils/quotes';

const QUOTE_CACHE_KEY = 'upwise_daily_quote';

interface DummyJsonQuoteResponse {
  quote?: string;
  author?: string;
}

export const quoteService = {
  getCached(): Quote | null {
    try {
      const raw = localStorage.getItem(QUOTE_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Quote>;
        if (typeof parsed.text === 'string' && parsed.text.trim()) {
          return {
            text: parsed.text,
            author:
              typeof parsed.author === 'string' && parsed.author.trim()
                ? parsed.author
                : 'Unknown',
          };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  },

  getCachedOrFallback(): Quote {
    return (
      this.getCached() ?? QUOTES[Math.floor(Math.random() * QUOTES.length)]
    );
  },

  saveCached(quote: Quote): void {
    try {
      localStorage.setItem(QUOTE_CACHE_KEY, JSON.stringify(quote));
    } catch {
      // Ignore storage errors
    }
  },

  async fetchRandomQuote(): Promise<Quote> {
    try {
      const response = await fetch('https://dummyjson.com/quotes/random', {
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) {
        throw new Error(`Quote API error: ${response.status}`);
      }
      const data = (await response.json()) as DummyJsonQuoteResponse;
      if (!data.quote) {
        throw new Error('Empty quote response');
      }
      const quote: Quote = {
        text: data.quote.trim(),
        author: data.author?.trim() || 'Unknown',
      };
      this.saveCached(quote);
      return quote;
    } catch {
      const fallback = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      this.saveCached(fallback);
      return fallback;
    }
  },
};
