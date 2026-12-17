import type { LangId, PlayerRecord, SportId } from '@core/types';
import { CURATED_PLAYER_FACTS, FALLBACK_SPORT_HISTORY, getCuratedPlayerFact } from '@config/playerFacts';

export interface LiveFactCard {
  text: string;
  source: 'Live Wikipedia' | 'Curated Fact';
  url?: string;
}

export interface OnThisDayFact {
  year: number;
  text: string;
  source: 'Wikimedia On This Day' | 'Era Archive';
  url?: string;
}

const playerFactCache = new Map<string, LiveFactCard>();
let onThisDayCache: Record<string, OnThisDayFact> = {};

function trimToTwoSentences(raw: string, maxChars = 210): string {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const sentences = clean.split(/(?<=[।.?!])\s+/).filter(Boolean);
  let out = sentences[0] || clean;
  if (sentences[1] && out.length + sentences[1].length + 1 <= maxChars) {
    out = `${out} ${sentences[1]}`;
  }
  if (out.length > maxChars) {
    out = `${out.slice(0, maxChars - 1).trimEnd()}…`;
  }
  return out;
}

/**
 * Fetches a live career fact/bio from the free, no-API-key Wikipedia REST API (CORS *),
 * falling back seamlessly to our curated bilingual fact bank if offline or unavailable.
 */
export async function fetchPlayerFact(player: PlayerRecord, lang: LangId): Promise<LiveFactCard> {
  const cacheKey = `${player.id}:${lang}`;
  if (playerFactCache.has(cacheKey)) {
    return playerFactCache.get(cacheKey)!;
  }

  // Always prefer curated custom/punchy facts if we want crisp trivia, OR fetch live Wikipedia summary on demand
  const wikiTitle = CURATED_PLAYER_FACTS[player.id]?.wikiTitle || player.name;
  const host = lang === 'hi' ? 'hi.wikipedia.org' : 'en.wikipedia.org';
  const slug = encodeURIComponent((lang === 'hi' && player.hiName ? player.hiName : wikiTitle).replace(/\s+/g, '_'));

  try {
    const res = await fetch(`https://${host}/api/rest_v1/page/summary/${slug}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as { extract?: string; content_urls?: { desktop?: { page?: string } } };
      const snippet = trimToTwoSentences(data.extract || '', 215);
      if (snippet && snippet.length > 35) {
        const card: LiveFactCard = {
          text: snippet,
          source: 'Live Wikipedia',
          url: data.content_urls?.desktop?.page,
        };
        playerFactCache.set(cacheKey, card);
        return card;
      }
    }
  } catch {
    // Silent fallback to curated bank
  }

  const fallback: LiveFactCard = {
    text: getCuratedPlayerFact(player, lang),
    source: 'Curated Fact',
  };
  playerFactCache.set(cacheKey, fallback);
  return fallback;
}

/**
 * Fetches a real "On This Day" milestone from Wikimedia's free REST API (CORS *),
 * prioritizing sports-related events when available on today's date, with curated sports history fallback.
 */
export async function fetchOnThisDayFact(sport: SportId, lang: LangId): Promise<OnThisDayFact> {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const cacheKey = `${sport}:${lang}:${mm}-${dd}`;
  if (onThisDayCache[cacheKey]) return onThisDayCache[cacheKey];

  const sportKeywords = sport === 'cricket'
    ? /\b(cricket|world cup|test match|ipl|wicket|century|ashes|sport|stadium|championship|olympic|medal|cup)\b/i
    : /\b(basketball|nba|finals|mvp|championship|sport|stadium|olympic|medal|record|league|cup)\b/i;

  if (lang === 'en') {
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`, {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = (await res.json()) as { events?: Array<{ year?: number; text?: string; pages?: Array<{ content_urls?: { desktop?: { page?: string } } }> }> };
        const events = data.events || [];
        const sportsEvent = events.find((e) => e.text && sportKeywords.test(e.text));
        const pick = sportsEvent || events.find((e) => e.year && e.year >= 1950 && e.text && e.text.length < 180) || events[0];
        if (pick && pick.text && pick.year) {
          const item: OnThisDayFact = {
            year: pick.year,
            text: trimToTwoSentences(pick.text, 195),
            source: 'Wikimedia On This Day',
            url: pick.pages?.[0]?.content_urls?.desktop?.page,
          };
          onThisDayCache[cacheKey] = item;
          return item;
        }
      }
    } catch {
      // fallback below
    }
  }

  const pool = FALLBACK_SPORT_HISTORY[sport] || FALLBACK_SPORT_HISTORY.cricket;
  const pick = pool[now.getDate() % pool.length];
  const fallback: OnThisDayFact = {
    year: pick.year,
    text: lang === 'hi' ? pick.hi : pick.en,
    source: 'Era Archive',
  };
  onThisDayCache[cacheKey] = fallback;
  return fallback;
}
