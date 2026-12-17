import type { LangId, PlayerRecord, SportId } from '@core/types';
import { PLAYER_CUSTOM_SCRIPTS } from '@config/scriptTemplates';

export interface PlayerFactEntry {
  en: string;
  hi: string;
  wikiTitle?: string; // Exact Wikipedia title when different from display name
}

/**
 * Curated Player Fun Facts & Wikipedia title mappings.
 * Instant, reliable, scroll-stopping facts in both English and Hindi — enhanced live via Wikipedia REST API!
 */
export const CURATED_PLAYER_FACTS: Record<string, PlayerFactEntry> = {
  // Cricket
  'sachin-tendulkar': {
    en: 'Sachin Tendulkar debuted for India at age 16 and went on to score 100 international centuries — a record still untouched.',
    hi: 'सचिन तेंदुलकर ने सिर्फ़ 16 साल की उम्र में डेब्यू किया और 100 अंतरराष्ट्रीय शतक बनाने का अटूट रिकॉर्ड बनाया।',
  },
  'jasprit-bumrah': {
    en: 'Jasprit Bumrah’s hyperextended arm gives his yorkers a late release point that makes 142 km/h feel like 150 km/h to batters.',
    hi: 'जसप्रीत बुमराह का अनोखा हाइपर-एक्सटेंडेड एक्शन उनकी 142 km/h गेंद को बल्लेबाज़ों के लिए 150 km/h जैसा तेज़ बना देता है।',
  },
  'ms-dhoni': {
    en: 'MS Dhoni is the only captain in cricket history to win all three major ICC white-ball trophies: T20 WC, ODI WC, and Champions Trophy.',
    hi: 'एमएस धोनी तीनों बड़े आईसीसी व्हाइट-बॉल खिताब (टी20 वर्ल्ड कप, वनडे वर्ल्ड कप और चैंपियंस ट्रॉफी) जीतने वाले इकलौते कप्तान हैं।',
  },
  'rishabh-pant': {
    en: 'Rishabh Pant’s fearless Gabba 89* broke Australia’s 32-year unbeaten Test streak in Brisbane in 2021.',
    hi: 'ऋषभ पंत की गाबा में खेली गई 89* रनों की पारी ने 2021 में ऑस्ट्रेलिया का 32 साल पुराना अजेय रिकॉर्ड तोड़ा था।',
  },
  'virat-kohli': {
    en: 'Virat Kohli smashed 765 runs in the 2023 ODI World Cup — the most ever in a single edition of the tournament.',
    hi: 'विराट कोहली ने 2023 वनडे वर्ल्ड कप में 765 रन बनाए, जो किसी एक वर्ल्ड कप में सबसे ज़्यादा रनों का रिकॉर्ड है।',
  },
  'suryakumar-yadav': {
    en: 'Suryakumar Yadav won ICC Men’s T20I Cricketer of the Year back-to-back in 2022 and 2023 with a career SR above 167.',
    hi: 'सूर्यकुमार यादव ने 2022 और 2023 में लगातार दो बार आईसीसी टी20 क्रिकेटर ऑफ़ द ईयर का अवॉर्ड जीता।',
  },
  'abhishek-sharma': {
    en: 'Abhishek Sharma trained under Yuvraj Singh and blasted a 37-ball T20I century — India’s second-fastest in T20 internationals.',
    hi: 'युवराज सिंह से ट्रेनिंग लेने वाले अभिषेक शर्मा ने सिर्फ़ 37 गेंदों में भारत का दूसरा सबसे तेज़ टी20 अंतरराष्ट्रीय शतक ठोका।',
  },
  'rohit-sharma': {
    en: 'Rohit Sharma is the only batter in cricket history to score three ODI double centuries, including a world-record 264.',
    hi: 'रोहित शर्मा वनडे क्रिकेट में तीन दोहरे शतक (जिसमें 264 का विश्व रिकॉर्ड शामिल है) लगाने वाले दुनिया के इकलौते बल्लेबाज़ हैं।',
  },
  'virender-sehwag': {
    en: 'Virender Sehwag hit two Test triple centuries and an ODI 219 — often singing Kishore Kumar songs at the crease to stay calm.',
    hi: 'वीरेंद्र सहवाग ने टेस्ट में दो तिहरे शतक और वनडे में 219 रन बनाए — और क्रीज़ पर अक्सर किशोर कुमार के गाने गुनगुनाते थे।',
  },
  'ab-de-villiers': {
    en: 'AB de Villiers owns the fastest ODI fifty (16 balls), century (31 balls), and 150 (64 balls) in international cricket.',
    hi: 'एबी डिविलियर्स के नाम वनडे क्रिकेट में सबसे तेज़ अर्धशतक (16 गेंद), शतक (31 गेंद) और 150 रन (64 गेंद) का रिकॉर्ड है।',
  },
  'wasim-akram': {
    en: 'Wasim Akram is the only bowler to take two hat-tricks in both Test cricket and One Day Internationals.',
    hi: 'वसीम अकरम टेस्ट और वनडे दोनों फॉर्मेट में दो-दो हैट्रिक लेने वाले क्रिकेट इतिहास के इकलौते गेंदबाज़ हैं।',
  },
  'shane-warne': {
    en: 'Shane Warne bowled the famous "Ball of the Century" to Mike Gatting with his very first delivery in Ashes cricket (1993).',
    hi: 'शेन वॉर्न ने 1993 एशेज की अपनी पहली ही गेंद पर माइक गैटिंग को मशहूर "बॉल ऑफ़ द सेंचुरी" डालकर आउट किया था।',
  },
  'rashid-khan': {
    en: 'Rashid Khan became the fastest bowler to reach 100 T20I wickets, doing it in just 53 matches for Afghanistan.',
    hi: 'राशिद खान सिर्फ़ 53 मैचों में 100 टी20 अंतरराष्ट्रीय विकेट पूरे करने वाले सबसे तेज़ गेंदबाज़ बने।',
  },
  'hardik-pandya': {
    en: 'Hardik Pandya bowled the iconic final over of the 2024 T20 World Cup Final, dismissing Heinrich Klaasen and David Miller.',
    hi: 'हार्दिक पांड्या ने 2024 टी20 वर्ल्ड कप फाइनल में क्लासेन और मिलर को आउट कर यादगार आख़िरी ओवर डाला था।',
  },
  'jacques-kallis': {
    en: 'Jacques Kallis is the only cricketer in history with over 10,000 runs AND 250+ wickets in both Tests and ODIs.',
    hi: 'जैक कैलिस टेस्ट और वनडे दोनों में 10,000 से ज़्यादा रन और 250+ विकेट लेने वाले दुनिया के इकलौते क्रिकेटर हैं।',
  },
  'adam-gilchrist': {
    en: 'Adam Gilchrist played in three consecutive ODI World Cup finals (1999, 2003, 2007), scoring 50+ in every single one — including 149 in 2007.',
    hi: 'एडम गिलक्रिस्ट ने लगातार तीन वनडे वर्ल्ड कप फाइनल में अर्धशतक लगाया, जिसमें 2007 का ऐतिहासिक 149 रन शामिल है।',
  },
  'muttiah-muralitharan': {
    en: 'Muttiah Muralitharan holds both all-time international wicket records: 800 Test wickets and 534 ODI wickets.',
    hi: 'मुथैया मुरलीधरन के नाम टेस्ट में 800 और वनडे में 534 विकेट के दोनों सर्वकालिक विश्व रिकॉर्ड दर्ज हैं।',
  },
  'lasith-malinga': {
    en: 'Lasith Malinga is the only bowler to take four wickets in four consecutive balls twice in international cricket.',
    hi: 'लसिथ मलिंगा अंतरराष्ट्रीय क्रिकेट में दो बार लगातार चार गेंदों पर चार विकेट लेने वाले इकलौते गेंदबाज़ हैं।',
  },
  'yuvraj-singh': {
    en: 'Yuvraj Singh smashed 6 sixes in a single Stuart Broad over in 2007 and reached his fifty in a world-record 12 balls.',
    hi: 'युवराज सिंह ने 2007 में स्टुअर्ट ब्रॉड के एक ओवर में 6 छक्के जड़े और सिर्फ़ 12 गेंदों में सबसे तेज़ अर्धशतक बनाया।',
  },
  'ravindra-jadeja': {
    en: 'Ravindra Jadeja routinely bowls an entire 6-ball over in under 2 minutes, choking batters before they can settle.',
    hi: 'रवींद्र जडेजा अक्सर अपना पूरा 6 गेंदों का ओवर 2 मिनट से भी कम समय में पूरा कर बल्लेबाज़ों को सोचने का मौका नहीं देते।',
  },

  // NBA
  'michael-jordan': {
    en: 'Michael Jordan won 10 NBA scoring titles and never lost a single NBA Finals series (6-0 with 6 Finals MVPs).',
    hi: 'माइकल जॉर्डन ने 10 एनबीए स्कोरिंग टाइटल जीते और अपने सभी 6 एनबीए फाइनल जीतकर 6 बार फाइनल एमवीपी बने।',
  },
  'victor-wembanyama': {
    en: 'At 7-foot-4 with an 8-foot wingspan, Victor Wembanyama became the youngest player ever to lead the NBA in blocks per game.',
    hi: '7 फुट 4 इंच लंबे विक्टर वेम्बान्यामा एनबीए में सबसे कम उम्र में ब्लॉक्स लीडर बनने वाले खिलाड़ी हैं।',
  },
  'kawhi-leonard': {
    en: 'Kawhi Leonard is one of only three players in NBA history to win Finals MVP with two different franchises (Spurs & Raptors).',
    hi: 'कावाई लियोनार्ड दो अलग-अलग टीमों (स्पर्स और रैप्टर्स) के साथ फाइनल एमवीपी जीतने वाले चुनिंदा खिलाड़ियों में से एक हैं।',
  },
  'lebron-james': {
    en: 'LeBron James is the NBA’s all-time leading scorer and the only player in history with 40,000+ points, 11,000+ rebounds, and 11,000+ assists.',
    hi: 'लेब्रॉन जेम्स एनबीए के सर्वकालिक टॉप स्कोरर हैं और 40,000+ पॉइंट्स के साथ 11,000+ रिबाउंड और असिस्ट करने वाले इकलौते खिलाड़ी हैं।',
  },
  'stephen-curry': {
    en: 'Stephen Curry is the only unanimous MVP in NBA history (2016) and shattered the all-time 3-pointers made record by over 1,000 shots.',
    hi: 'स्टेफ करी एनबीए इतिहास के इकलौते सर्वसम्मत एमवीपी हैं और सबसे ज़्यादा थ्री-पॉइंटर लगाने का रिकॉर्ड उनके नाम है।',
  },
  'nikola-jokic': {
    en: 'Nikola Jokić was drafted 41st overall during a Taco Bell commercial and went on to win 3 NBA MVPs and a Finals MVP.',
    hi: 'निकोला योकिच को 41वें नंबर पर ड्राफ्ट किया गया था और बाद में उन्होंने 3 एनबीए एमवीपी और एक फाइनल एमवीपी जीता।',
  },
  'kobe-bryant': {
    en: 'Kobe Bryant scored 81 points against Toronto in 2006 and dropped 60 points in the final game of his 20-year Lakers career.',
    hi: 'कोबी ब्रायंट ने 2006 में एक ही मैच में 81 पॉइंट्स बनाए और अपने करियर के आख़िरी मैच में भी 60 पॉइंट्स स्कोर किए।',
  },
  'luka-doncic': {
    en: 'Luka Dončić won EuroLeague MVP at age 19 before scoring 73 points in a single NBA game — tied for fourth-most ever.',
    hi: 'लुका डॉन्चिच सिर्फ़ 19 साल की उम्र में यूरोलीग एमवीपी बने और एनबीए के एक मैच में 73 पॉइंट्स स्कोर कर चुके हैं।',
  },
  'shaquille-oneal': {
    en: 'Shaquille O’Neal broke so many rims early in his career that the NBA had to redesign and reinforce every arena backboard.',
    hi: 'शकील ओनील ने करियर की शुरुआत में इतने रिम तोड़े कि एनबीए को हर स्टेडियम के बैकबोर्ड को मज़बूत करना पड़ा।',
  },
  'giannis-antetokounmpo': {
    en: 'Giannis Antetokounmpo dropped 50 points, 14 rebounds, and 5 blocks in Game 6 of the 2021 NBA Finals to clinch Milwaukee’s title.',
    hi: 'यानिस एंटेटोकोनम्पो ने 2021 एनबीए फाइनल के गेम 6 में 50 पॉइंट्स, 14 रिबाउंड और 5 ब्लॉक्स के साथ खिताब जिताया।',
  },
  'shai-gilgeous-alexander': {
    en: 'Shai Gilgeous-Alexander became the first guard since Michael Jordan to average 30+ PPG on 50%+ shooting in consecutive seasons.',
    hi: 'शाई गिलजस-अलेक्जेंडर माइकल जॉर्डन के बाद लगातार सीज़न में 50%+ शूटिंग पर 30+ पॉइंट्स औसत रखने वाले पहले गार्ड बने।',
  },
  'anthony-edwards': {
    en: 'Anthony Edwards led the NBA in 3-pointers made while still bringing explosive rim-rocking dunks that earned constant young-MJ comparisons.',
    hi: 'एंथनी एडवर्ड्स ने हाई-वॉल्यूम थ्री-पॉइंटर के साथ विस्फोटक डंक्स लगाकर अपनी तुलना युवा माइकल जॉर्डन से करवाई।',
  },
  'hakeem-olajuwon': {
    en: 'Hakeem Olajuwon is the only player ever to win NBA MVP, Defensive Player of the Year, and Finals MVP in the same season (1994).',
    hi: 'हकीम ओलाजुवोन एक ही सीज़न (1994) में एमवीपी, डीपीओवाई और फाइनल एमवीपी तीनों जीतने वाले इकलौते खिलाड़ी हैं।',
  },
  'dennis-rodman': {
    en: 'Dennis Rodman led the NBA in rebounding for 7 consecutive seasons while standing just 6-foot-7.',
    hi: 'सिर्फ़ 6 फुट 7 इंच के कद के बावजूद डेनिस रॉडमैन लगातार 7 सीज़न तक एनबीए के नंबर 1 रिबाउंडर रहे।',
  },
  'viv-richards': {
    wikiTitle: 'Viv Richards',
    en: 'Sir Viv Richards never wore a batting helmet throughout his international career, yet struck at 90.2 in ODIs during an era averaging under 69.',
    hi: 'सर विव रिचर्ड्स ने पूरे करियर में कभी हेलमेट नहीं पहना, फिर भी 70-80 के दशक में 90.2 के स्ट्राइक रेट से रन बनाए।',
  },
  'sunil-gavaskar': {
    wikiTitle: 'Sunil Gavaskar',
    en: 'Sunil Gavaskar became the first cricketer in history to reach 10,000 Test runs and averaged over 65 against the fearsome West Indies pace attack.',
    hi: 'सुनील गावस्कर 10,000 टेस्ट रन पूरे करने वाले दुनिया के पहले बल्लेबाज़ बने और वेस्टइंडीज की तेज़ गेंदबाज़ी के ख़िलाफ़ 65+ का औसत रखा।',
  },
  'kapil-dev': {
    wikiTitle: 'Kapil Dev',
    en: 'Kapil Dev’s unbeaten 175* against Zimbabwe in the 1983 World Cup rescued India from 17 for 5 and sparked their historic title run.',
    hi: '1983 वर्ल्ड कप में ज़िम्बाब्वे के ख़िलाफ़ 17/5 से टीम को निकालकर कपिल देव ने नाबाद 175* रन बनाकर भारत को विश्व विजेता बनाया।',
  },
  'imran-khan': {
    wikiTitle: 'Imran Khan',
    en: 'Imran Khan averaged 51 with the bat and 19 with the ball over the final decade of his international career, culminating in the 1992 World Cup.',
    hi: 'इमरान खान ने अपने करियर के आख़िरी दशक में 51 की बैटिंग औसत और 19 की बॉलिंग औसत के साथ 1992 वर्ल्ड कप जीता।',
  },
  'malcolm-marshall': {
    wikiTitle: 'Malcolm Marshall',
    en: 'Malcolm Marshall maintained a Test bowling average of 20.94 — the finest among all fast bowlers with 200+ wickets.',
    hi: 'मैल्कम मार्शल का टेस्ट बॉलिंग औसत 20.94 रहा, जो 200+ विकेट लेने वाले सभी तेज़ गेंदबाज़ों में सर्वश्रेष्ठ है।',
  },
  'joel-garner': {
    wikiTitle: 'Joel Garner',
    en: 'Standing 6-foot-8, Joel Garner holds the lowest ODI career economy rate in history (3.09 runs per over) among bowlers with 100+ wickets.',
    hi: '6 फुट 8 इंच लंबे जोएल गार्नर के नाम 100+ वनडे विकेट लेने वाले गेंदबाज़ों में सबसे कम 3.09 इकोनॉमी रेट का विश्व रिकॉर्ड है।',
  },
  'kareem-abdul-jabbar': {
    wikiTitle: 'Kareem Abdul-Jabbar',
    en: 'Kareem Abdul-Jabbar won a record 6 NBA MVP awards and perfected the skyhook — widely regarded as the most unguardable shot in basketball history.',
    hi: 'करीम अब्दुल-जब्बार ने रिकॉर्ड 6 एनबीए एमवीपी अवॉर्ड जीते और उनका स्काईहुक बास्केटबॉल का सबसे अजेय शॉट माना जाता है।',
  },
  'larry-bird': {
    wikiTitle: 'Larry Bird',
    en: 'Larry Bird won three consecutive NBA MVPs (1984–86) and was the first player to record multiple 50-40-90 shooting seasons.',
    hi: 'लैरी बर्ड ने लगातार तीन एनबीए एमवीपी (1984-86) जीते और 50-40-90 शूटिंग क्लब की शुरुआत करने वाले पहले खिलाड़ी बने।',
  },
  'magic-johnson': {
    wikiTitle: 'Magic Johnson',
    en: 'As a 20-year-old rookie in Game 6 of the 1980 Finals, Magic Johnson started at center and dropped 42 points, 15 rebounds, and 7 assists to win Finals MVP.',
    hi: '1980 के फाइनल के गेम 6 में महज़ 20 साल के रूकी मैजिक जॉनसन ने सेंटर खेलते हुए 42 पॉइंट्स और 15 रिबाउंड्स के साथ फाइनल एमवीपी जीता।',
  },
  'julius-erving': {
    wikiTitle: 'Julius Erving',
    en: 'Julius "Dr. J" Erving bridged the ABA and NBA, popularizing above-the-rim athleticism while winning 4 combined MVP awards.',
    hi: 'जूलियस "डॉ. जे" इरविंग ने हवा में उड़कर डंक मारने की आधुनिक शैली को लोकप्रिय बनाया और कुल 4 एमवीपी अवॉर्ड जीते।',
  },
  'bill-walton': {
    wikiTitle: 'Bill Walton',
    en: 'Bill Walton’s 1977 Finals run with Portland showcased elite outlet passing and rim protection, earning Finals MVP followed by 1978 regular-season MVP.',
    hi: 'बिल वॉल्टन ने 1977 में पोर्टलैंड को ऐतिहासिक चैंपियनशिप जिताई और अगले ही साल 1978 में एनबीए एमवीपी बने।',
  },
};

export const FALLBACK_SPORT_HISTORY: Record<SportId, Array<{ year: number; en: string; hi: string }>> = {
  cricket: [
    { year: 1975, en: 'In 1975, Clive Lloyd’s 102 off 85 balls led West Indies to capture the inaugural Cricket World Cup at Lord’s.', hi: '1975 में क्लाइव लॉयड के 85 गेंदों में 102 रनों की बदौलत वेस्टइंडीज ने लॉर्ड्स में पहला क्रिकेट वर्ल्ड कप जीता था।' },
    { year: 1983, en: 'In 1983, Kapil Dev’s underdog Indian side defended 183 against the two-time champion West Indies at Lord’s to transform world cricket.', hi: '1983 में कपिल देव की भारतीय टीम ने लॉर्ड्स में वेस्टइंडीज के ख़िलाफ़ 183 रन बचाकर विश्व क्रिकेट का इतिहास बदल दिया।' },
    { year: 1996, en: 'In 1996, Sri Lanka revolutionized white-ball cricket by attacking the first 15 overs — launching the modern Powerplay era.', hi: '1996 में श्रीलंका ने पहले 15 ओवर में ताबड़तोड़ बल्लेबाज़ी कर मॉडर्न पॉवरप्ले क्रिकेट की शुरुआत की थी।' },
    { year: 2007, en: 'In 2007, India won the inaugural ICC T20 World Cup in a last-over thriller against Pakistan in Johannesburg.', hi: '2007 में भारत ने जोहान्सबर्ग के रोमांचक आख़िरी ओवर में पाकिस्तान को हराकर पहला टी20 वर्ल्ड कप जीता था।' },
    { year: 2011, en: 'In 2011, MS Dhoni sealed India’s ODI World Cup triumph at Wankhede with an unforgettable 91* and a towering straight six.', hi: '2011 में एमएस धोनी ने वानखेड़े में 91* की पारी और ऐतिहासिक छक्के के साथ भारत को वनडे वर्ल्ड कप जिताया था।' },
    { year: 2024, en: 'In 2024, India went unbeaten (8–0) to capture the ICC T20 World Cup in Barbados behind Bumrah’s 4.17 economy.', hi: '2024 में भारत ने बारबाडोस में बिना एक भी मैच हारे (8–0) टी20 वर्ल्ड कप खिताब अपने नाम किया।' },
  ],
  nba: [
    { year: 1979, en: 'In 1979, the NBA adopted the 3-point line — a rule change that slowly transformed basketball spacing over the next four decades.', hi: '1979 में एनबीए ने थ्री-पॉइंट लाइन लागू की, जिसने अगले चार दशकों में बास्केटबॉल की रणनीति पूरी तरह बदल दी।' },
    { year: 1984, en: 'In 1984, Larry Bird and Magic Johnson met in the first of their iconic NBA Finals duels, launching basketball’s modern golden era.', hi: '1984 में लैरी बर्ड और मैजिक जॉनसन पहली बार एनबीए फाइनल में भिड़े और बास्केटबॉल का स्वर्णिम दौर शुरू हुआ।' },
    { year: 1996, en: 'In 1996, Michael Jordan and Scottie Pippen led the Chicago Bulls to a historic 72–10 regular season and NBA championship.', hi: '1996 में माइकल जॉर्डन और स्कॉटी पिप्पेन ने शिकागो बुल्स को 72–10 के ऐतिहासिक रिकॉर्ड के साथ खिताब जिताया।' },
    { year: 2016, en: 'In 2016, Stephen Curry became the NBA’s first unanimous MVP as the 3-point revolution reshaped basketball spacing forever.', hi: '2016 में स्टेफ करी पहले सर्वसम्मत एमवीपी बने और थ्री-पॉइंट क्रांति ने बास्केटबॉल को हमेशा के लिए बदल दिया।' },
    { year: 2023, en: 'In 2023, Nikola Jokić became the first player in NBA history to lead the entire playoffs in total points, rebounds, and assists.', hi: '2023 में निकोला योकिच प्लेऑफ़्स में पॉइंट्स, रिबाउंड्स और असिस्ट्स तीनों में टॉप करने वाले पहले खिलाड़ी बने।' },
  ],
};

export function getCuratedPlayerFact(player: PlayerRecord, lang: LangId): string {
  const override = PLAYER_CUSTOM_SCRIPTS[player.id];
  if (lang === 'hi' && override?.customFactHi) return override.customFactHi;
  if (lang === 'en' && override?.customFactEn) return override.customFactEn;

  const entry = CURATED_PLAYER_FACTS[player.id];
  if (entry) return lang === 'hi' ? entry.hi : entry.en;

  if (lang === 'hi') {
    return `${player.hiName || player.name} (${player.countryOrTeam}) ${player.era} के दौर के प्रमुख ${player.roleLabel} रहे हैं — ${player.tagline}।`;
  }
  return `${player.name} (${player.countryOrTeam}) defined the ${player.era} as a standout ${player.roleLabel}: ${player.tagline}.`;
}
