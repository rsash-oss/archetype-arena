export type MusicTrackId =
  | 'desi-trap'
  | 'stadium-anthem'
  | 'phonk-drift'
  | 'lofi-analytics'
  | 'cinematic-clash'
  | 'custom'
  | 'none';

export interface MusicTrackMeta {
  id: MusicTrackId;
  name: string;
  vibe: string;
  bpm: number;
  recommendedFor: string;
}

export const MUSIC_TRACKS: MusicTrackMeta[] = [
  {
    id: 'desi-trap',
    name: 'Desi Trap · Cricket Hype',
    vibe: '808 glide + tabla bounce + pentatonic lead',
    bpm: 124,
    recommendedFor: 'Cricket Reels & IPL/WC face-offs',
  },
  {
    id: 'stadium-anthem',
    name: 'Stadium Anthem · Broadcast',
    vibe: 'Epic brass chords + driving toms + riser',
    bpm: 118,
    recommendedFor: 'Big legend clashes & Finals hype',
  },
  {
    id: 'phonk-drift',
    name: 'Phonk Drift · Gen-Z Edit',
    vibe: 'Iconic cowbell riff + crunchy 808 groove',
    bpm: 128,
    recommendedFor: 'Fast NBA & Cricket Shorts edits',
  },
  {
    id: 'lofi-analytics',
    name: 'Lo-Fi Analytics Groove',
    vibe: 'Warm Rhodes chords + chill boom-bap',
    bpm: 92,
    recommendedFor: '30s stat breakdowns & podcasts',
  },
  {
    id: 'cinematic-clash',
    name: 'Cinematic Knockout Tension',
    vibe: 'Sub-drone + staccato strings + reveal hit',
    bpm: 108,
    recommendedFor: 'Bat vs Ball & Clutch showdowns',
  },
  {
    id: 'none',
    name: 'No Music (Voice Only)',
    vibe: 'Clean narration without background bed',
    bpm: 0,
    recommendedFor: 'Adding trending audio directly in Instagram',
  },
];

export function getMusicTrack(id: MusicTrackId): MusicTrackMeta {
  return MUSIC_TRACKS.find((t) => t.id === id) || MUSIC_TRACKS[0];
}
