import type { LangId } from '@core/types';

const PRONUNCIATION_MAP: Array<[RegExp, string]> = [
  // Tricky NBA names
  [/Nikola Joki[cć]/gi, 'Nee-ko-lah Yo-kitch'],
  [/Luka Don[cč]i[cć]/gi, 'Loo-kah Don-chitch'],
  [/Giannis Antetokounmpo/gi, 'Yah-niss Ahn-tet-oh-koom-poh'],
  [/Kawhi Leonard/gi, 'Kuh-wye Leonard'],
  [/Shai Gilgeous-Alexander/gi, 'Shay Gill-juss Alexander'],
  [/Alperen [SŞ]eng[uü]n/gi, 'Al-per-en Shen-goon'],
  [/Kristaps Porzi[nņ][gģ]is/gi, 'Kris-tahps Por-zing-iss'],
  [/Manu Gin[oó]bili/gi, 'Mah-noo Jih-noh-bee-lee'],
  [/Peja Stojakovi[cć]/gi, 'Pay-jah Stoy-ah-ko-vitch'],
  [/Toni Kuko[cč]/gi, 'Tony Koo-kotch'],
  [/Arvydas Sabonis/gi, 'Ar-vee-dass Sah-bo-niss'],
  [/Domantas Sabonis/gi, 'Do-mahn-tass Sah-bo-niss'],
  [/Dwyane Wade/gi, 'Dwayne Wade'],
  [/Hakeem Olajuwon/gi, 'Hah-keem Oh-lah-zhoo-wahn'],
  [/Dikembe Mutombo/gi, 'Dih-kem-bay Moo-tom-bo'],
  [/Alonzo Mourning/gi, 'Ah-lon-zo Morning'],
  [/Paolo Banchero/gi, 'Pow-lo Ban-kero'],
  [/OG Anunoby/gi, 'Oh-Gee Ah-noo-no-bee'],
  [/Victor Wembanyama/gi, 'Victor Wem-bahn-yah-mah'],
  [/\bWemby\b/gi, 'Wem-bee'],
  [/Jaren Jackson Jr\./gi, 'Jair-en Jackson Junior'],
  [/De'Aaron Fox/gi, 'Dee-Air-on Fox'],
  [/Ja Morant/gi, 'Jah More-ant'],
  [/Bam Adebayo/gi, 'Bam Ah-deh-bye-oh'],
  [/Rudy Gobert/gi, 'Rudy Go-bear'],
  [/Dirk Nowitzki/gi, 'Dirk No-vit-skee'],
  [/Chet Holmgren/gi, 'Chet Home-gren'],
  [/\bSGA\b/g, 'S-G-A'],

  // Tricky Cricket names
  [/Sachin Tendulkar/gi, 'Suh-chin Ten-dool-kar'],
  [/Jasprit Bumrah/gi, 'Juss-preet Boom-rah'],
  [/Suryakumar Yadav/gi, 'Soor-yah-koo-mar Yah-duv'],
  [/Yashasvi Jaiswal/gi, 'Yah-shuss-vee Jice-wall'],
  [/Abhishek Sharma/gi, 'Uh-bee-shake Shar-mah'],
  [/Shubman Gill/gi, 'Shoob-mahn Gill'],
  [/Muttiah Muralitharan/gi, 'Moo-tye-ah Moo-rah-lee-thah-ran'],
  [/Sanath Jayasuriya/gi, 'Sah-nahth Jye-ah-soor-ee-ah'],
  [/Matheesha Pathirana/gi, 'Mah-thee-shah Pah-thee-rah-nah'],
  [/Varun Chakravarthy/gi, 'Vah-roon Chuck-rah-var-thee'],
  [/Heinrich Klaasen/gi, 'Hine-rik Klah-sen'],
  [/AB de Villiers/gi, 'A-B deh Vill-yers'],
  [/\bMS Dhoni\b/gi, 'M-S Doh-nee'],
  [/Virat Kohli/gi, 'Vee-raht Koh-lee'],
  [/Ravindra Jadeja/gi, 'Rah-vin-drah Jah-day-jah'],
  [/Virender Sehwag/gi, 'Vee-ren-der Say-wahg'],
  [/Hardik Pandya/gi, 'Har-dik Pahn-dyah'],
  [/Rishabh Pant/gi, 'Ree-shub Punt'],
  [/Kuldeep Yadav/gi, 'Kool-deep Yah-duv'],
  [/\bSKY\b/g, 'Sky'],

  // Sports metrics & eras
  [/\bT20\b/gi, 'T-twenty'],
  [/\bIPL\b/g, 'I-P-L'],
  [/\bODI\b/g, 'O-D-I'],
  [/\bWKT\/100\b/gi, 'wickets per hundred balls'],
  [/\bDISM\/10\b/gi, 'dismissals per ten matches'],
  [/\bB-SR\b/gi, 'bowling strike rate'],
  [/\bD-ECON\b/gi, 'death overs economy'],
  [/\bBDRY%/gi, 'boundary percentage'],
  [/\bDOT%/gi, 'dot ball percentage'],
  [/\bECON\b/g, 'economy rate'],
  [/\bSR\b/g, 'strike rate'],
  [/\b1990s\b/gi, 'nineteen nineties'],
  [/\b2000s\b/gi, 'two thousands'],
  [/\b2010s\b/gi, 'twenty tens'],
  [/\b2020s\b/gi, 'twenty twenties'],
  [/'90s\b|\b90s\b/gi, 'nineties'],
  [/'00s\b|\b00s\b/gi, 'two thousands'],
  [/'10s\b|\b10s\b/gi, 'twenty tens'],
  [/'20s\b|\b20s\b/gi, 'twenty twenties'],
  [/(\d+(?:\.\d+)?)x\b/gi, '$1 times'],
  [/\b3PA rate\b/gi, 'three-point attempt rate'],
  [/\b3PA%/gi, 'three-point attempt rate'],
  [/\b3PA\b/g, 'three-point attempts'],
  [/\b3&D\b/gi, 'three-and-D'],
  [/\bPTS\/100\b/gi, 'points per hundred possessions'],
  [/\bAST\/100\b/gi, 'assists per hundred possessions'],
  [/\bSTL\/100\b/gi, 'steals per hundred possessions'],
  [/\bBLK\/100\b/gi, 'blocks per hundred possessions'],
  [/\bREB\/100\b/gi, 'rebounds per hundred possessions'],
  [/\bDRtg\b/g, 'defensive rating'],
  [/\bORtg\b/g, 'offensive rating'],
  [/\bPG\b/g, 'point guard'],
  [/\bvs\.\s|\bvs\s/gi, 'versus '],
  [/—/g, ', '],
];

const HINDI_PRONUNCIATION_MAP: Array<[RegExp, string]> = [
  [/360°/g, '360 डिग्री'],
  [/(\d+(?:\.\d+)?)%/g, '$1 प्रतिशत'],
  [/\+(\d+(?:\.\d+)?)/g, 'प्लस $1'],
  [/(\d+(?:\.\d+)?)x\b/gi, '$1 गुना'],
  [/\bT20\b/gi, 'टी20'],
  [/\bIPL\b/g, 'आईपीएल'],
  [/\bODI\b/g, 'वनडे'],
  [/\bSR\b/g, 'स्ट्राइक रेट'],
  [/\bECON\b/g, 'इकोनॉमी रेट'],
  [/\bBDRY%/gi, 'बाउंड्री रेट'],
  [/\bDOT%/gi, 'डॉट बॉल प्रतिशत'],
  [/\bWKT\/100\b/gi, 'विकेट प्रति 100 बॉल'],
  [/\bPTS\/100\b/gi, 'पॉइंट्स प्रति 100 पोज़ेशन'],
  [/\b3PA%/gi, 'थ्री-पॉइंट रेट'],
  [/\bDRtg\b/g, 'डिफेंसिव रेटिंग'],
  [/\bORtg\b/g, 'ऑफेंसिव रेटिंग'],
  [/\bvs\.\s|\bvs\s/gi, 'बनाम '],
  [/—/g, ', '],
];

export function toSpokenText(rawText: string, lang: LangId | null = null): string {
  let out = String(rawText || '').trim();
  const isHindi = lang === 'hi' || (!lang && /[\u0900-\u097F]/.test(out));
  const rules = isHindi ? HINDI_PRONUNCIATION_MAP : PRONUNCIATION_MAP;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\n{2,}/g, isHindi ? '। ' : '. ').replace(/\s+/g, ' ').trim();
}

export function chunkSpeechText(text: string, maxChars = 240): string[] {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.split(/(?<=[।.?!])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if (cur && cur.length + 1 + s.length > maxChars) {
      chunks.push(cur);
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

function formatSrtTime(totalSeconds: number): string {
  const msTotal = Math.max(0, Math.round(totalSeconds * 1000));
  const hrs = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

export function generateSrtFromScript(scriptText: string, totalDurationSec = 16): string {
  const clean = String(scriptText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  const words = clean.split(' ');
  const chunks: string[] = [];
  let cur: string[] = [];

  for (const w of words) {
    cur.push(w);
    const endsSentence = /[.?!—।]$/.test(w);
    if ((cur.length >= 6 && endsSentence) || cur.length >= 9) {
      chunks.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur.join(' '));

  const totalWords = Math.max(1, words.length);
  const safeDuration = Math.max(6, Number(totalDurationSec) || 16);
  let cursor = 0;

  return (
    chunks
      .map((chunk, idx) => {
        const chunkWords = chunk.split(' ').length;
        const slice = idx === chunks.length - 1
          ? Math.max(0.8, safeDuration - cursor)
          : (chunkWords / totalWords) * safeDuration;
        const start = cursor;
        const end = Math.min(safeDuration, cursor + slice);
        cursor = end;
        return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${chunk}`;
      })
      .join('\n\n') + '\n'
  );
}
