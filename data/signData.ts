import { SignDefinition } from '../types';

export const signs: SignDefinition[] = [
  { 
    id: '1', 
    name: 'SOS',
    name_hi: 'बचाओ (SOS)',
    description: "Structure: Cross wrists 'X' over head. Hold 3s.",
    description_hi: "संरचना: सिर के ऊपर कलाई को 'X' आकार में क्रॉस करें। 3 सेकंड तक रखें।", 
    category: 'emergency', 
    image: 'https://placehold.co/600x400/7f1d1d/ffffff?text=ACTION:+Cross+Wrists+Over+Head' 
  },
  { 
    id: '2', 
    name: 'HELP', 
    name_hi: 'मदद (Help)',
    description: 'Structure: Closed fist (Right) taps on flat open palm (Left).', 
    description_hi: "संरचना: बंद मुट्ठी (दाएं) को खुली हथेली (बाएं) पर थपथपाएं।",
    category: 'emergency', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Fist+Tap+On+Palm' 
  },
  { 
    id: '3', 
    name: 'STOP',
    name_hi: 'रुको (Stop)',
    description: 'Structure: Open palm facing forward, fingers straight. Hold still.',
    description_hi: "संरचना: खुली हथेली सामने की ओर, उंगलियां सीधी। स्थिर रखें।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Open+Palm+Stop' 
  },
  { 
    id: '4', 
    name: 'GO',
    name_hi: 'जाओ (Go)',
    description: 'Structure: Index finger pointing and moving forward.',
    description_hi: "संरचना: तर्जनी उंगली से आगे की ओर इशारा करते हुए ले जाएं।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Point+Index+Forward' 
  },
  { 
    id: '5', 
    name: 'YES',
    name_hi: 'हाँ (Yes)',
    description: 'Structure: Closed fist making a nodding motion (up/down).',
    description_hi: "संरचना: बंद मुट्ठी से 'हाँ' में सिर हिलाने जैसी गति (ऊपर/नीचे)।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Fist+Nodding' 
  },
  { 
    id: '6', 
    name: 'NO',
    name_hi: 'नहीं (No)',
    description: 'Structure: Index and Thumb pinch repeatedly OR Index shake.',
    description_hi: "संरचना: तर्जनी उंगली को 'नहीं' में हिलाएं।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Index+Finger+Shake' 
  },
  { 
    id: '7', 
    name: 'HELLO',
    name_hi: 'नमस्ते (Hello)',
    description: 'Structure: Open palm, fingers up, wave side-to-side.',
    description_hi: "संरचना: खुली हथेली, उंगलियां ऊपर, दाएं-बाएं हिलाएं (वेव करें)।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+Wave+Hand' 
  },
  { 
    id: '8', 
    name: 'GOOD',
    name_hi: 'अच्छा (Good)',
    description: 'Structure: Thumbs up gesture, held stationary.',
    description_hi: "संरचना: अंगूठा ऊपर (Thumbs up) का इशारा, स्थिर रखें।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+Thumbs+Up' 
  },
  { 
    id: '9', 
    name: 'BAD',
    name_hi: 'बुरा (Bad)',
    description: 'Structure: Thumbs down gesture, held stationary.',
    description_hi: "संरचना: अंगूठा नीचे (Thumbs down) का इशारा, स्थिर रखें।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+Thumbs+Down' 
  },
  { 
    id: '10', 
    name: 'PEACE',
    name_hi: 'शांति (Peace)',
    description: 'Structure: Index and Middle fingers extended (V-Shape).',
    description_hi: "संरचना: तर्जनी और मध्य उंगली से 'V' का आकार बनाएं।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+V-Sign+Fingers' 
  },
  { 
    id: '11', 
    name: 'I LOVE YOU',
    name_hi: 'प्यार (Love)',
    description: 'Structure: Thumb, Index, Pinky extended. Ring/Middle curled.',
    description_hi: "संरचना: अंगूठा, तर्जनी और छोटी उंगली खुली। बीच की दो उंगलियां बंद।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+Thumb+Index+Pinky+Up' 
  },
  { 
    id: '12', 
    name: 'EAT',
    name_hi: 'खाना (Eat)',
    description: 'Structure: All fingertips touching thumb, tap near mouth.',
    description_hi: "संरचना: सभी उंगलियां अंगूठे से जुड़ी, मुंह के पास टैप करें।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Fingertips+To+Mouth' 
  },
  { 
    id: '14', 
    name: 'THANK YOU',
    name_hi: 'धन्यवाद (Thank You)',
    description: 'Structure: Flat hand touches chin, then moves forward.',
    description_hi: "संरचना: सपाट हाथ थोड़ी (chin) को छूकर आगे की ओर ले जाएं।", 
    category: 'social', 
    image: 'https://placehold.co/600x400/1e293b/60a5fa?text=ACTION:+Chin+To+Forward' 
  },
  { 
    id: '15', 
    name: 'THINKING',
    name_hi: 'सोचना (Thinking)',
    description: 'Structure: Index finger tapping or resting on temple.',
    description_hi: "संरचना: तर्जनी उंगली कनपटी (temple) पर रखें या थपथपाएं।", 
    category: 'basic', 
    image: 'https://placehold.co/600x400/1e293b/4ade80?text=ACTION:+Index+To+Temple' 
  },
];

export const getSignForText = (text: string) => {
  const normalized = text.toLowerCase().trim();
  // We search in English names primarily for code logic, but could extend to Hindi if needed
  return signs.find(s => normalized.includes(s.name.toLowerCase()));
};