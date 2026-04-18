/* ============================================
   VOCABULARY — Unit 9 Social Issues (shared)
   Cùng data với Word-Meaning-Match để đảm bảo
   học sinh học nhất quán qua nhiều game.
   ============================================ */

const VOCABULARY = {
  all: [
    // === Single words (easier) ===
    { word: 'sites',             phonetic: '/saɪt/',            definition: 'places on the internet you visit (like YouTube, Facebook)' },
    { word: 'entertainment',     phonetic: '/ˌentəˈteɪnmənt/',  definition: 'things that make you have fun (watching videos, playing games)' },
    { word: 'risks',             phonetic: '/rɪsk/',            definition: 'things that can cause problems or danger' },
    { word: 'comments',          phonetic: '/ˈkɒment/',         definition: 'messages people write online under posts' },
    { word: 'images',            phonetic: '/ˈɪmɪdʒ/',          definition: 'pictures you see online or in real life' },
    { word: 'clothes',           phonetic: '/kləʊðz/',          definition: 'things you wear (shirt, trousers, dress)' },
    { word: 'society',           phonetic: '/səˈsaɪəti/',       definition: 'all people living together in a country or place' },
    { word: 'identities',        phonetic: '/aɪˈdentəti/',      definition: 'who a person is (name, face, personal info)' },

    // === Compound / harder ===
    { word: 'body shaming',      phonetic: '/ˈʃeɪmɪŋ/',         definition: 'saying bad things about someone\u2019s body (too fat, too thin)' },
    { word: 'cyberbullying',     phonetic: '/ˈsaɪbəbʊliɪŋ/',    definition: 'hurting someone online (sending mean messages)' },
    { word: 'social media',      phonetic: '/ˈsəʊʃl ˈmiːdiə/',  definition: 'websites or apps where people share posts and photos' },
    { word: 'influencers',       phonetic: '/ˈɪnfluənsə(r)/',   definition: 'people online who many people follow and listen to' },
    { word: 'harmful content',   phonetic: '/ˈhɑːmfl ˈkɒntent/',definition: 'online things that are bad or dangerous (violence, bad ideas)' },
    { word: 'social networks',   phonetic: '/ˈsəʊʃl ˈnetwɜːks/',definition: 'online places to connect with others (like Facebook)' },
    { word: 'essential role',    phonetic: '/ɪˈsenʃl rəʊl/',    definition: 'a very important job or part' },
    { word: 'social media users',phonetic: '/ˈjuːzə(r)/',       definition: 'people who use apps like Facebook, TikTok' }
  ]
};

/* ----- Utilities ----- */

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Lấy 1 từ làm đáp án đúng + (n-1) distractors khác từ pool.
 * Trả về: { correct, distractors: [...] }
 */
function pickRound(poolSize) {
  const shuffled = shuffleArray(VOCABULARY.all);
  const correct = shuffled[0];
  const distractors = shuffled.slice(1, poolSize);
  return { correct, distractors };
}
