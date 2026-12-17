/**
 * ============================================================================
 * ARCHETYPE ARENA — CONFIGURABLE VOICEOVER SCRIPT TEMPLATES & PLAYER OVERRIDES
 * ============================================================================
 * Edit or add templates below anytime — no engine changes required!
 *
 * Available placeholders automatically replaced for every matchup:
 *   {{playerA}}       - Full name of Player A (Hindi or English)
 *   {{playerB}}       - Full name of Player B (Hindi or English)
 *   {{shortA}}        - Short name of Player A
 *   {{shortB}}        - Short name of Player B
 *   {{eraA}}          - Era of Player A (e.g., 1990s / 90 के दशक)
 *   {{eraB}}          - Era of Player B (e.g., 2020s / 2020 के दशक)
 *   {{modePhrase}}    - Active 6-skill mode (e.g., 6 pure batting skills / कीपिंग और बैटिंग की 6 स्किल्स)
 *   {{leader}}        - Summary of who won the 6-skill radar
 *   {{statHighlight}} - Top 2 head-to-head stat callouts for the active mode
 *   {{insight}}       - Computed "Did You Know?" analytical edge
 *   {{funFact}}       - Optional single interesting player fact (empty if toggled off)
 *   {{unitLabel}}     - "per 100 balls" / "per 100 possessions"
 */

export interface ScriptTemplate {
  id: string;
  name: string;
  vibe: string;
  hi15: string;
  hi30: string;
  en15: string;
  en30: string;
}

export interface PlayerScriptOverride {
  /** Optional custom opening hook used when this player is featured */
  hookEn?: string;
  hookHi?: string;
  /** Optional custom player trivia fact you want prioritized for this player */
  customFactEn?: string;
  customFactHi?: string;
}

export const SCRIPT_TEMPLATES: ScriptTemplate[] = [
  {
    id: 'debate-hook',
    name: '1. Classic Debate Hook',
    vibe: 'Balanced viral question',
    hi15: '{{playerA}} बनाम {{playerB}} — {{eraA}} की टक्कर {{eraB}} से। {{modePhrase}} में {{leader}}। {{funFact}}क्या आप जानते हैं? {{insight}} आप किसे चुनोगे?',
    hi30: '{{eraA}} के {{playerA}} बनाम {{eraB}} के {{playerB}} — असली आंकड़ों की टक्कर में कौन आगे निकलेगा?\n\nहाईलाइट्स नहीं, हमने दोनों खिलाड़ियों को उनके दौर के हिसाब से बराबर किया और {{modePhrase}} में रैंक किया। रडार पर {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} कमेंट में बताओ — आपकी टीम में कौन जाएगा?',
    en15: '{{playerA}} versus {{playerB}} — {{eraA}} meets {{eraB}}. Across {{modePhrase}}, {{leader}}. {{funFact}}Did you know? {{insight}} Who you got?',
    en30: '{{playerA}} versus {{playerB}} — who really wins when you strip away nostalgia and normalize both eras?\n\nWe era-adjusted both stars {{unitLabel}} across {{modePhrase}}. On the radar, {{leader}}, with {{statHighlight}}. {{funFact}}\n\nAnd did you know? {{insight}} Drop your pick in the comments!',
  },
  {
    id: 'hot-take',
    name: '2. Spicy Hot Take',
    vibe: 'Bold scroll-stopper',
    hi15: 'बहुत से फैंस को यह सच पसंद नहीं आएगा — {{playerA}} बनाम {{playerB}} के डेटा में {{leader}}! {{funFact}}क्या आप जानते हैं? {{insight}} सहमत हो या नहीं?',
    hi30: 'एक कड़वा सच — ज़्यादातर लोग सिर्फ नाम देखकर फैसला करते हैं, लेकिन {{playerA}} बनाम {{playerB}} का डेटा कुछ और कहता है!\n\n{{modePhrase}} में दोनों को उनके दौर के हिसाब से बराबर करने पर {{leader}}, और {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} क्या डेटा सही है या आपका फेवरेट?',
    en15: 'Hot take that might upset the group chat: in {{playerA}} versus {{playerB}}, {{leader}}. {{funFact}}Did you know? {{insight}} Agree or disagree?',
    en30: 'Unpopular opinion — fans argue with highlights, not era-adjusted math. Look what happens when we put {{playerA}} against {{playerB}}!\n\nNormalized {{unitLabel}} across {{modePhrase}}, {{leader}}, highlighted by {{statHighlight}}. {{funFact}}\n\nAnd did you know? {{insight}} Tell me why I’m wrong in the comments.',
  },
  {
    id: 'rapid-fire',
    name: '3. Gen-Z Rapid Fire',
    vibe: 'Fast punchy 15s pacing',
    hi15: '15 सेकंड में फैसला! {{playerA}} बनाम {{playerB}}। {{modePhrase}}: {{leader}}। {{funFact}}बड़ा फैक्ट: {{insight}} कमेंट में नाम लिखो!',
    hi30: 'सीधा पॉइंट पर आते हैं — {{playerA}} बनाम {{playerB}}, बिना किसी फालतू बहस के!\n\n{{modePhrase}} में रडार साफ़ बोल रहा है: {{leader}}। मुख्य आंकड़े: {{statHighlight}}। {{funFact}}\n\nऔर सबसे चौंकाने वाला फैक्ट: {{insight}} एक नाम चुनो — कमेंट करो!',
    en15: 'Settling this in 15 seconds: {{playerA}} vs {{playerB}}. {{modePhrase}}: {{leader}}. {{funFact}}Wild stat: {{insight}} Pick one!',
    en30: 'No fluff, just straight numbers — {{playerA}} versus {{playerB}} head-to-head!\n\nAcross {{modePhrase}}, {{leader}}, driven by {{statHighlight}}. {{funFact}}\n\nThe craziest takeaway? {{insight}} One name only — drop it below.',
  },
  {
    id: 'stat-bomb',
    name: '4. Numbers Don’t Lie',
    vibe: 'Data-first analyst',
    hi15: 'आंकड़े कभी झूठ नहीं बोलते। {{playerA}} और {{playerB}} के {{modePhrase}} में {{leader}}। {{funFact}}क्या आप जानते हैं? {{insight}}',
    hi30: 'इमोशन एक तरफ और डेटा दूसरी तरफ — आज {{playerA}} बनाम {{playerB}} का पूरा पोस्टमार्टम करते हैं।\n\nदोनों के दौर के औसत से तुलना करने के बाद {{modePhrase}} में {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nखास बात: {{insight}} डेटा के हिसाब से आपका वोट किसे है?',
    en15: 'Numbers don’t lie. In {{playerA}} vs {{playerB}}, {{modePhrase}} show {{leader}}. {{funFact}}Did you know? {{insight}}',
    en30: 'Forget the bias — let’s let era-adjusted data settle {{playerA}} versus {{playerB}}.\n\nWhen we grade both players against their own era baseline across {{modePhrase}}, {{leader}}, featuring {{statHighlight}}. {{funFact}}\n\nKey insight: {{insight}} Does the radar match your eye test?',
  },
  {
    id: 'group-chat',
    name: '5. Group Chat Settler',
    vibe: 'Shareable friend-debate',
    hi15: 'इसे अपने ग्रुप चैट में भेजो! {{playerA}} बनाम {{playerB}} की बहस आज खत्म — {{modePhrase}} में {{leader}}। {{funFact}}{{insight}}',
    hi30: 'हर फैन ग्रुप में यह बहस रोज़ होती है — {{playerA}} बेहतर हैं या {{playerB}}?\n\nआज हमने रडार पर {{modePhrase}} टेस्ट किए और नतीजा साफ़ है: {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} उस दोस्त को टैग करो जो इससे असहमत होगा!',
    en15: 'Send this to your group chat! {{playerA}} vs {{playerB}} — across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}}',
    en30: 'Every sports group chat argues over {{playerA}} versus {{playerB}} — so we ran both careers through our era-adjusted radar.\n\nAcross {{modePhrase}}, {{leader}}, with {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Tag the friend who still refuses to believe this!',
  },
  {
    id: 'era-clash',
    name: '6. Time-Machine Era Clash',
    vibe: 'Cross-decade sci-fi angle',
    hi15: 'अगर टाइम-मशीन से {{eraA}} के {{playerA}} को {{eraB}} के {{playerB}} के सामने उतार दें? {{modePhrase}} में {{leader}}। {{funFact}}{{insight}}',
    hi30: 'सोचिए अगर हम टाइम-मशीन चलाकर {{eraA}} के {{playerA}} और {{eraB}} के {{playerB}} को एक ही मैदान में उतार दें!\n\nदौर के फर्क को बराबर करने पर {{modePhrase}} में {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nऔर क्या आप जानते हैं? {{insight}} कौन-सा दौर ज़्यादा ख़तरनाक था?',
    en15: 'What if a time machine dropped {{eraA}} {{playerA}} straight into {{eraB}} against {{playerB}}? Across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}}',
    en30: 'Imagine dropping {{eraA}} {{playerA}} straight into the {{eraB}} against {{playerB}} on an even playing field.\n\nAdjusted for era scoring and pace across {{modePhrase}}, {{leader}}, showing {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Which era comes out on top?',
  },
  {
    id: 'storyteller',
    name: '7. Documentary Narrator',
    vibe: 'Cinematic storytelling',
    hi15: 'दो अलग दौर, दो महान शैली — {{playerA}} और {{playerB}}। {{modePhrase}} के रडार पर {{leader}}। {{funFact}}{{insight}}',
    hi30: 'खेल बदलता है, नियम बदलते हैं, लेकिन महानता के आंकड़े कहानी खुद बयां करते हैं। आज आमने-सामने हैं {{eraA}} के {{playerA}} और {{eraB}} के {{playerB}}।\n\n{{modePhrase}} में {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nएक अनसुना पहलू: {{insight}} इतिहास में आप किसे ऊपर रखेंगे?',
    en15: 'Two eras, two distinct blueprints — {{playerA}} and {{playerB}}. On the {{modePhrase}} radar, {{leader}}. {{funFact}}{{insight}}',
    en30: 'Rules evolve, styles shift, and generations collide — yet greatness leaves a unmistakable statistical fingerprint. Today: {{eraA}} {{playerA}} versus {{eraB}} {{playerB}}.\n\nAcross {{modePhrase}}, {{leader}}, anchored by {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Whose legacy stands taller?',
  },
  {
    id: 'myth-buster',
    name: '8. Myth Buster',
    vibe: 'Surprising stat twist',
    hi15: 'एक बड़ा भ्रम टूटने वाला है! {{playerA}} बनाम {{playerB}} में सबको एक तरफा लगता है, लेकिन {{modePhrase}} में {{leader}}। {{funFact}}{{insight}}',
    hi30: 'ज़्यादातर फैंस मानकर चलते हैं कि {{playerA}} बनाम {{playerB}} एकतरफ़ा मुकाबला है — लेकिन असली डेटा देखकर आप चौंक जाएंगे!\n\n{{modePhrase}} में {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} क्या इस आँकड़े ने आपको हैरान किया?',
    en15: 'Time to bust a huge sports myth: {{playerA}} vs {{playerB}} isn’t what you think. Across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}}',
    en30: 'Most fans assume {{playerA}} versus {{playerB}} is a blowout — until you actually look at the era-normalized radar.\n\nAcross {{modePhrase}}, {{leader}}, with {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Did that stat surprise you?',
  },
  {
    id: 'clutch-pressure',
    name: '9. Big-Game Clutch Spotlight',
    vibe: 'High-stakes final over / Game 7',
    hi15: 'आख़िरी ओवर हो या फाइनल मैच — आप किसे चुनोगे: {{playerA}} या {{playerB}}? {{modePhrase}} में {{leader}}। {{funFact}}{{insight}}',
    hi30: 'दबाव अपने चरम पर है और मैच दांव पर लगा है — आप गेंद या बल्ला किसे सौंपेंगे: {{playerA}} या {{playerB}}?\n\n{{modePhrase}} के 6 पैमानों पर {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nदिलचस्प बात: {{insight}} फाइनल प्रेशर में आपका भरोसा किस पर है?',
    en15: 'Championship on the line — {{playerA}} or {{playerB}}? Across {{modePhrase}}, {{leader}}. {{funFact}}Did you know? {{insight}}',
    en30: 'Season on the line, pressure at maximum — who do you trust more: {{playerA}} or {{playerB}}?\n\nGrading both stars across {{modePhrase}}, {{leader}}, powered by {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Who gets the ball with everything on the line?',
  },
  {
    id: 'tale-of-tape',
    name: '10. Tale of the Tape',
    vibe: 'Classic TV broadcast card',
    hi15: 'टेल ऑफ़ द टेप: {{playerA}} बनाम {{playerB}}। {{modePhrase}} में {{leader}}। {{funFact}}मुख्य अंतर: {{insight}}',
    hi30: 'पेश है आज का टेल ऑफ़ द टेप — एक तरफ {{eraA}} के {{playerA}}, दूसरी तरफ {{eraB}} के {{playerB}}।\n\nहमने {{modePhrase}} के सभी 6 स्तंभों की तुलना की। स्कोरबोर्ड पर {{leader}}, और {{statHighlight}}। {{funFact}}\n\nब्रोडकास्ट नोट: {{insight}} आपका विजेता कौन है?',
    en15: 'Tale of the Tape: {{playerA}} vs {{playerB}}. Across {{modePhrase}}, {{leader}}. {{funFact}}The edge: {{insight}}',
    en30: 'Welcome to the Tale of the Tape — in the red corner, {{eraA}} {{playerA}}; in the teal corner, {{eraB}} {{playerB}}.\n\nAcross {{modePhrase}}, {{leader}}, featuring {{statHighlight}}. {{funFact}}\n\nBroadcast note: {{insight}} Who takes the belt?',
  },
  {
    id: 'eye-test-vs-data',
    name: '11. Eye Test vs. Data',
    vibe: 'Analytics vs pure flair',
    hi15: 'आँखों का टेस्ट या रडार डेटा? {{playerA}} बनाम {{playerB}} में {{modePhrase}} पर {{leader}}। {{funFact}}{{insight}}',
    hi30: 'कुछ खिलाड़ी स्टाइल से दिल जीतते हैं और कुछ आंकड़ों से — {{playerA}} बनाम {{playerB}} इस बहस का सबसे बड़ा उदाहरण है।\n\n{{modePhrase}} के रडार पर {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} आप आई-टेस्ट चुनते हैं या डेटा?',
    en15: 'Eye test versus analytics: in {{playerA}} vs {{playerB}}, {{leader}} across {{modePhrase}}. {{funFact}}{{insight}}',
    en30: 'Some legends dominate the eye test, others break the analytics model — {{playerA}} versus {{playerB}} pits both head-to-head.\n\nAcross {{modePhrase}}, {{leader}}, showing {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Are you riding with the eye test or the radar?',
  },
  {
    id: 'trivia-lead',
    name: '12. Trivia-First Hook',
    vibe: 'Opens with an intriguing fact',
    hi15: '{{funFact}}अब देखिए {{playerA}} बनाम {{playerB}} की असली टक्कर — {{modePhrase}} में {{leader}}। {{insight}} आप किसे चुनोगे?',
    hi30: '{{funFact}}इसी वजह से {{playerA}} बनाम {{playerB}} की तुलना इतनी ख़ास हो जाती है!\n\nजब हमने दोनों को {{modePhrase}} पर तौला, तो {{leader}}, जहाँ {{statHighlight}}। \n\nऔर क्या आप जानते हैं? {{insight}} कमेंट में अपनी पसंद ज़रूर लिखें!',
    en15: '{{funFact}}Now put {{playerA}} head-to-head with {{playerB}} — across {{modePhrase}}, {{leader}}. {{insight}} Who takes it?',
    en30: '{{funFact}}That’s what makes {{playerA}} versus {{playerB}} such a fascinating matchup!\n\nWhen we compare both across {{modePhrase}}, {{leader}}, highlighted by {{statHighlight}}.\n\nAnd did you know? {{insight}} Drop your winner below!',
  },
  {
    id: 'hidden-edge',
    name: '13. Hidden Edge Breakdown',
    vibe: 'Highlights what fans miss',
    hi15: 'ज़्यादातर लोग यह स्किल नज़रअंदाज़ कर देते हैं — {{playerA}} बनाम {{playerB}} के {{modePhrase}} में {{leader}}। {{funFact}}{{insight}}',
    hi30: 'सिर्फ़ बड़े स्कोर देखने से पूरी तस्वीर नहीं मिलती — असली फर्क छुपे हुए स्किल्स में होता है! देखिए {{playerA}} बनाम {{playerB}}।\n\n{{modePhrase}} में {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} कौन-सी स्किल सबसे ज़्यादा मायने रखती है?',
    en15: 'Here’s the hidden edge most fans miss in {{playerA}} vs {{playerB}}: across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}}',
    en30: 'Box scores only tell half the story — the real separation lives in the radar details between {{playerA}} and {{playerB}}.\n\nAcross {{modePhrase}}, {{leader}}, powered by {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Which skill matters most to you?',
  },
  {
    id: 'goat-check',
    name: '14. GOAT Resume Check',
    vibe: 'Legacy & peak greatness',
    hi15: 'पीक ग्रेटनेस टेस्ट: {{playerA}} बनाम {{playerB}}। {{modePhrase}} के रडार पर {{leader}}। {{funFact}}{{insight}} असली GOAT कौन?',
    hi30: 'जब हम ऑल-टाइम पीक की बात करते हैं, तो {{playerA}} और {{playerB}} का नाम सबसे ऊपर आता है।\n\n{{modePhrase}} में दोनों के आंकड़ों को बराबर करने पर {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nक्या आप जानते हैं? {{insight}} आपकी ऑल-टाइम XI में पहला नाम किसका होगा?',
    en15: 'Peak greatness check: {{playerA}} vs {{playerB}}. Across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}} Who’s your GOAT?',
    en30: 'When fans debate all-time peaks, {{playerA}} and {{playerB}} always enter the conversation.\n\nNormalized across {{modePhrase}}, {{leader}}, backed by {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Who makes your all-time starting lineup first?',
  },
  {
    id: 'comment-war',
    name: '15. Comment-Section Starter',
    vibe: 'Max engagement CTA',
    hi15: 'कमेंट सेक्शन में असली जंग शुरू! {{playerA}} या {{playerB}}? {{modePhrase}} में {{leader}}। {{funFact}}{{insight}} अपना वोट अभी दो!',
    hi30: 'आज कमेंट सेक्शन दो हिस्सों में बंटने वाला है — एक तरफ {{playerA}} के फैंस, दूसरी तरफ {{playerB}} के!\n\nहमने {{modePhrase}} में दोनों को परखा: {{leader}}, जहाँ {{statHighlight}}। {{funFact}}\n\nऔर क्या आप जानते हैं? {{insight}} {{shortA}} के लिए 1 लिखें, {{shortB}} के लिए 2!',
    en15: 'Comment section is about to explode: {{playerA}} or {{playerB}}? Across {{modePhrase}}, {{leader}}. {{funFact}}{{insight}} Vote below!',
    en30: 'The comment section is definitely splitting in half on this one — {{playerA}} versus {{playerB}}!\n\nWe stacked both careers across {{modePhrase}}: {{leader}}, with {{statHighlight}}. {{funFact}}\n\nDid you know? {{insight}} Drop 1 for {{shortA}} or 2 for {{shortB}}!',
  },
];

/**
 * Per-Player Custom Script Overrides & Priority Facts.
 * Add any player ID (from cricketData.ts or nbaData.ts) to give that player
 * custom opening hooks or signature facts you want reused across Reels!
 */
export const PLAYER_CUSTOM_SCRIPTS: Record<string, PlayerScriptOverride> = {
  'ms-dhoni': {
    hookEn: 'Captain Cool behind the stumps and ice in his veins at the death — MS Dhoni enters the arena!',
    hookHi: 'विकेट के पीछे बिजली जैसी फुर्ती और आख़िरी ओवर में बर्फ़ जैसा ठंडा दिमाग — एमएस धोनी मैदान में हैं!',
    customFactEn: 'Fun fact: MS Dhoni holds the record for the fastest stumping in international cricket at just 0.08 seconds.',
    customFactHi: 'दिलचस्प फैक्ट: एमएस धोनी के नाम अंतरराष्ट्रीय क्रिकेट में सिर्फ़ 0.08 सेकंड में सबसे तेज़ स्टंपिंग करने का रिकॉर्ड है।',
  },
  'sachin-tendulkar': {
    hookEn: 'The God of Cricket facing modern analytics — how does 1990s Sachin Tendulkar hold up?',
    hookHi: 'क्रिकेट के भगवान सचिन तेंदुलकर जब मॉडर्न एनालिटिक्स के सामने आते हैं, तो क्या नतीजा निकलता है?',
    customFactEn: 'Fun fact: Sachin Tendulkar scored 100 international centuries and was the first batter in history to hit an ODI double century.',
    customFactHi: 'दिलचस्प फैक्ट: सचिन तेंदुलकर ने 100 अंतरराष्ट्रीय शतक लगाए और वनडे में पहला दोहरा शतक जड़ने वाले खिलाड़ी बने।',
  },
  'jasprit-bumrah': {
    hookEn: 'Unorthodox action, pinpoint yorkers, zero mercy — Jasprit Bumrah is a statistical anomaly!',
    hookHi: 'अनोखा एक्शन और सटीक यॉर्कर — जसप्रीत बुमराह मॉडर्न क्रिकेट के सबसे बड़े डेटा आउटलायर हैं!',
    customFactEn: 'Fun fact: Jasprit Bumrah won Player of the Tournament in the 2024 T20 World Cup with an astonishing 4.17 economy rate.',
    customFactHi: 'दिलचस्प फैक्ट: जसप्रीत बुमराह ने 2024 टी20 वर्ल्ड कप में सिर्फ़ 4.17 की इकोनॉमी के साथ प्लेयर ऑफ़ द टूर्नामेंट जीता।',
  },
  'virat-kohli': {
    customFactEn: 'Fun fact: Virat Kohli averages over 64 in successful ODI run chases and holds the record for the most ODI centuries (50+).',
    customFactHi: 'दिलचस्प फैक्ट: सफल वनडे रन-चेज़ में विराट कोहली का औसत 64 से ज़्यादा है और उनके नाम सबसे ज़्यादा वनडे शतक हैं।',
  },
  'rishabh-pant': {
    customFactEn: 'Fun fact: Rishabh Pant became the first Indian wicketkeeper to score Test centuries in England, Australia, and South Africa.',
    customFactHi: 'दिलचस्प फैक्ट: ऋषभ पंत इंग्लैंड, ऑस्ट्रेलिया और साउथ अफ्रीका तीनों में टेस्ट शतक लगाने वाले पहले भारतीय कीपर हैं।',
  },
  'michael-jordan': {
    hookEn: 'Six Finals, six Finals MVPs, zero Game 7s — Michael Jordan sets the standard!',
    hookHi: '6 फाइनल, 6 फाइनल एमवीपी और कभी गेम 7 नहीं खेला — माइकल जॉर्डन का दबदबा बेमिसाल है!',
    customFactEn: 'Fun fact: Michael Jordan is the only player in NBA history to win Defensive Player of the Year and the scoring title in the exact same season (1988).',
    customFactHi: 'दिलचस्प फैक्ट: माइकल जॉर्डन एक ही सीज़न में स्कोरिंग टाइटल और डिफेंसिव प्लेयर ऑफ़ द ईयर जीतने वाले इकलौते खिलाड़ी हैं।',
  },
  'victor-wembanyama': {
    customFactEn: 'Fun fact: Victor Wembanyama became the first rookie in NBA history to make the All-Defensive First Team while leading the league in blocks.',
    customFactHi: 'दिलचस्प फैक्ट: विक्टर वेम्बान्यामा अपने रूकी सीज़न में ही ऑल-डिफेंसिव फर्स्ट टीम में चुने जाने वाले पहले खिलाड़ी हैं।',
  },
};

export function getScriptTemplate(templateId?: string): ScriptTemplate {
  return SCRIPT_TEMPLATES.find((t) => t.id === templateId) || SCRIPT_TEMPLATES[0];
}
