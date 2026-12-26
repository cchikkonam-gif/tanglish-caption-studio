/*
 * Tanglish Caption Studio — Tanglish -> Tamil transliteration
 * Best-effort only: a common-word dictionary first, then phonetic rules.
 * Output is always meant to be checked/edited by the user.
 * Works in the browser (window.Tanglish) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Tanglish = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Common Tanglish words -> correct Tamil spelling.
     This is where most accuracy comes from; rules handle the rest. */
  var DICTIONARY = {
    // pronouns / people
    'naan': 'நான்', 'na': 'நான்', 'nee': 'நீ', 'neenga': 'நீங்க', 'neengal': 'நீங்கள்',
    'avan': 'அவன்', 'aval': 'அவள்', 'avanga': 'அவங்க', 'avargal': 'அவர்கள்',
    'avar': 'அவர்', 'naanga': 'நாங்க', 'naangal': 'நாங்கள்', 'namma': 'நம்ம',
    'nammal': 'நம்மள்', 'en': 'என்', 'enakku': 'எனக்கு', 'enaku': 'எனக்கு',
    'un': 'உன்', 'unakku': 'உனக்கு', 'unaku': 'உனக்கு', 'ungalukku': 'உங்களுக்கு',
    'enna': 'என்ன', 'ennada': 'என்னடா', 'yaar': 'யார்', 'yaaru': 'யாரு',
    'amma': 'அம்மா', 'appa': 'அப்பா', 'anna': 'அண்ணா', 'akka': 'அக்கா',
    'thambi': 'தம்பி', 'thangachi': 'தங்கச்சி', 'nanban': 'நண்பன்', 'nanbi': 'நண்பி',
    'friend': 'ஃபிரண்ட்', 'friends': 'ஃபிரண்ட்ஸ்', 'sir': 'சார்', 'madam': 'மேடம்',
    'teacher': 'டீச்சர்', 'student': 'ஸ்டூடண்ட்', 'students': 'ஸ்டூடண்ட்ஸ்',
    // question / place / time words
    'eppadi': 'எப்படி', 'epdi': 'எப்படி', 'eppadhi': 'எப்படி', 'yen': 'ஏன்',
    'eppo': 'எப்போ', 'eppodhu': 'எப்போது', 'enga': 'எங்க', 'enge': 'எங்கே',
    'ingu': 'இங்கு', 'inga': 'இங்க', 'anga': 'அங்க', 'idhu': 'இது', 'adhu': 'அது',
    'indha': 'இந்த', 'andha': 'அந்த', 'ippo': 'இப்போ', 'ippodhu': 'இப்போது',
    'appuram': 'அப்புறம்', 'apram': 'அப்புறம்', 'apparam': 'அப்புறம்',
    'inniki': 'இன்னைக்கு', 'innaikku': 'இன்னைக்கு', 'naalaikku': 'நாளைக்கு',
    'naalaiku': 'நாளைக்கு', 'nethu': 'நேத்து', 'netru': 'நேற்று',
    'kaalai': 'காலை', 'kaalaila': 'காலையில', 'saayangaalam': 'சாயங்காலம்',
    'raathiri': 'ராத்திரி', 'night': 'நைட்', 'morning': 'மார்னிங்',
    'vanakkam': 'வணக்கம்', 'nandri': 'நன்றி', 'thanks': 'தேங்க்ஸ்',
    // common verbs / helpers
    'sollu': 'சொல்லு', 'sollunga': 'சொல்லுங்க', 'sonna': 'சொன்ன', 'sonnen': 'சொன்னேன்',
    'paaru': 'பாரு', 'paarunga': 'பாருங்க', 'paathen': 'பாத்தேன்', 'paartha': 'பார்த்த',
    'vaa': 'வா', 'vaanga': 'வாங்க', 'vandhu': 'வந்து', 'vandha': 'வந்த', 'varen': 'வரேன்',
    'po': 'போ', 'ponga': 'போங்க', 'poren': 'போறேன்', 'pona': 'போன',
    'pannu': 'பண்ணு', 'panna': 'பண்ண', 'panren': 'பண்றேன்', 'pannunga': 'பண்ணுங்க',
    'pannina': 'பண்ணின', 'panniten': 'பண்ணிட்டேன்', 'seiyu': 'செய்யு', 'seidhu': 'செய்து',
    'mudiyum': 'முடியும்', 'mudiyaadhu': 'முடியாது', 'mudiyadhu': 'முடியாது',
    'venum': 'வேணும்', 'vendum': 'வேண்டும்', 'vendam': 'வேண்டாம்', 'venaam': 'வேணாம்',
    'irukku': 'இருக்கு', 'irukken': 'இருக்கேன்', 'irukka': 'இருக்க', 'irundhu': 'இருந்து',
    'illa': 'இல்ல', 'illai': 'இல்லை', 'aama': 'ஆமா', 'aamaam': 'ஆமாம்',
    'sari': 'சரி', 'seri': 'சரி', 'ok': 'ஓகே', 'okay': 'ஓகே',
    'theriyum': 'தெரியும்', 'theriyaadhu': 'தெரியாது', 'theriyadhu': 'தெரியாது',
    'puriyum': 'புரியும்', 'puriyaadhu': 'புரியாது', 'puriyala': 'புரியல',
    'kudu': 'குடு', 'kudunga': 'குடுங்க', 'edu': 'எடு', 'edunga': 'எடுங்க',
    'kelu': 'கேளு', 'kelunga': 'கேளுங்க', 'kettadhu': 'கேட்டது',
    'pesu': 'பேசு', 'pesunga': 'பேசுங்க', 'pesalam': 'பேசலாம்',
    'padikkalam': 'படிக்கலாம்', 'padippu': 'படிப்பு', 'velai': 'வேலை',
    'saapidu': 'சாப்பிடு', 'saapadu': 'சாப்பாடு', 'sapadu': 'சாப்பாடு',
    'thoongu': 'தூங்கு', 'ezhundhu': 'எழுந்து', 'nillu': 'நில்லு',
    'start': 'ஸ்டார்ட்', 'stop': 'ஸ்டாப்', 'ready': 'ரெடி', 'wait': 'வெயிட்',
    // adjectives / connectors
    'romba': 'ரொம்ப', 'nalla': 'நல்ல', 'nalladhu': 'நல்லது', 'periya': 'பெரிய',
    'chinna': 'சின்ன', 'kutty': 'குட்டி', 'pudhu': 'புது', 'pazhaya': 'பழைய',
    'seekiram': 'சீக்கிரம்', 'medhuva': 'மெதுவா', 'konjam': 'கொஞ்சம்',
    'neraya': 'நிறைய', 'ellaam': 'எல்லாம்', 'ellam': 'எல்லாம்', 'ellarum': 'எல்லாரும்',
    'ellaarum': 'எல்லாரும்', 'onnu': 'ஒண்ணு', 'rendu': 'ரெண்டு', 'moonu': 'மூணு',
    'naalu': 'நாலு', 'anju': 'அஞ்சு', 'aaru': 'ஆறு', 'ezhu': 'ஏழு', 'ettu': 'எட்டு',
    'ombodhu': 'ஒம்போது', 'pathu': 'பத்து', 'nooru': 'நூறு', 'aayiram': 'ஆயிரம்',
    'aana': 'ஆனா', 'aanal': 'ஆனால்', 'adhanaala': 'அதனால', 'adhanaal': 'அதனால்',
    'appadi': 'அப்படி', 'ippadi': 'இப்படி', 'apdi': 'அப்படி', 'ipdi': 'இப்படி',
    'mattrum': 'மற்றும்', 'kuda': 'கூட', 'kooda': 'கூட', 'illaama': 'இல்லாம',
    'dhaan': 'தான்', 'dhan': 'தான்', 'than': 'தான்', 'la': 'ல', 'le': 'லே',
    'da': 'டா', 'di': 'டி', 'pa': 'பா', 'ma': 'மா',
    // creator / video words
    'video': 'வீடியோ', 'caption': 'கேப்ஷன்', 'captions': 'கேப்ஷன்ஸ்',
    'channel': 'சேனல்', 'youtube': 'யூடியூப்', 'instagram': 'இன்ஸ்டாகிராம்',
    'reel': 'ரீல்', 'reels': 'ரீல்ஸ்', 'shorts': 'ஷார்ட்ஸ்', 'subscribe': 'சப்ஸ்கிரைப்',
    'like': 'லைக்', 'share': 'ஷேர்', 'comment': 'கமெண்ட்', 'follow': 'ஃபாலோ',
    'phone': 'போன்', 'mobile': 'மொபைல்', 'app': 'ஆப்', 'link': 'லிங்க்',
    'download': 'டவுன்லோட்', 'upload': 'அப்லோட்', 'free': 'ஃப்ரீ',
    'tamil': 'தமிழ்', 'tamizh': 'தமிழ்', 'tanglish': 'தமிங்கிலீஷ்',
    'english': 'இங்கிலீஷ்', 'school': 'ஸ்கூல்', 'college': 'காலேஜ்',
    'veedu': 'வீடு', 'veetla': 'வீட்ல', 'ooru': 'ஊரு', 'oor': 'ஊர்',
    'kaasu': 'காசு', 'panam': 'பணம்', 'vilai': 'விலை', 'kadai': 'கடை',
    'vaazhthukkal': 'வாழ்த்துக்கள்',
    'pirandha': 'பிறந்த', 'naal': 'நாள்', 'inru': 'இன்று', 'indru': 'இன்று',
    'mudhal': 'முதல்', 'kadaisi': 'கடைசி', 'mudivu': 'முடிவு',
    'uyir': 'உயிர்', 'manasu': 'மனசு', 'manam': 'மனம்', 'kaadhal': 'காதல்',
    'kadhal': 'காதல்', 'anbu': 'அன்பு', 'nambikkai': 'நம்பிக்கை',
    'vetri': 'வெற்றி', 'tholvi': 'தோல்வி', 'bayam': 'பயம்', 'sandhosham': 'சந்தோஷம்',
    'santosham': 'சந்தோஷம்', 'kavalai': 'கவலை', 'azhaga': 'அழகா', 'azhagana': 'அழகான',
    'nanba': 'நண்பா', 'kondu': 'கொண்டு', 'useful': 'யூஸ்ஃபுல்',
    'pannalam': 'பண்ணலாம்', 'sollalam': 'சொல்லலாம்', 'paakkalam': 'பாக்கலாம்',
    'pakkalam': 'பாக்கலாம்', 'poduradhu': 'போடுறது', 'theriyuma': 'தெரியுமா',
    'marakaama': 'மறக்காம', 'marakkaama': 'மறக்காம', 'irukkum': 'இருக்கும்',
    'varum': 'வரும்', 'pogum': 'போகும்', 'aagum': 'ஆகும்', 'seivom': 'செய்வோம்',
    'pannuvom': 'பண்ணுவோம்', 'pannuven': 'பண்ணுவேன்', 'solluven': 'சொல்லுவேன்',
    'oru': 'ஒரு', 'mudiyuma': 'முடியுமா', 'venuma': 'வேணுமா',
    'irukkeenga': 'இருக்கீங்க', 'eppadiyum': 'எப்படியும்',
    'kandippa': 'கண்டிப்பா', 'nichayama': 'நிச்சயமா',
    'udane': 'உடனே', 'ippove': 'இப்போவே', 'thirumba': 'திரும்ப',
    'marubadiyum': 'மறுபடியும்', 'adhukku': 'அதுக்கு', 'idhukku': 'இதுக்கு',
    'adhula': 'அதுல', 'idhula': 'இதுல', 'adha': 'அத', 'idha': 'இத',
    'avlo': 'அவ்ளோ', 'ivlo': 'இவ்ளோ', 'evlo': 'எவ்ளோ', 'avvalavu': 'அவ்வளவு',
    'paathukko': 'பாத்துக்கோ', 'paathukkonga': 'பாத்துக்கோங்க'
  };

  var VOWELS = [
    ['aai', 'ஐ', 'ை'], ['ai', 'ஐ', 'ை'], ['au', 'ஔ', 'ௌ'],
    ['aa', 'ஆ', 'ா'], ['ae', 'ஏ', 'ே'], ['ee', 'ஈ', 'ீ'], ['ii', 'ஈ', 'ீ'],
    ['oo', 'ஊ', 'ூ'], ['uu', 'ஊ', 'ூ'], ['oa', 'ஓ', 'ோ'],
    ['a', 'அ', ''], ['e', 'எ', 'ெ'], ['i', 'இ', 'ி'], ['o', 'ஒ', 'ொ'], ['u', 'உ', 'ு']
  ];

  /* Consonant spellings, longest first. Values are Tamil base letters. */
  var CONSONANTS = [
    ['ksh', 'க்ஷ'], ['zh', 'ழ'], ['ch', 'ச'], ['sh', 'ஷ'], ['th', 'த'],
    ['dh', 'த'], ['bh', 'ப'], ['ph', 'ஃப'], ['kh', 'க'], ['gh', 'க'],
    ['jh', 'ஜ'], ['ng', 'ங'], ['nj', 'ஞ'], ['nn', 'ன'], ['ll', 'ள'],
    ['rr', 'ற'], ['k', 'க'], ['g', 'க'], ['c', 'ச'], ['j', 'ஜ'],
    ['t', 'ட'], ['d', 'ட'], ['n', 'ந'], ['p', 'ப'], ['b', 'ப'],
    ['m', 'ம'], ['y', 'ய'], ['r', 'ர'], ['l', 'ல'], ['v', 'வ'],
    ['w', 'வ'], ['s', 'ச'], ['h', 'ஹ'], ['f', 'ஃப'], ['z', 'ஜ'],
    ['q', 'க'], ['x', 'க்ஸ்']
  ];

  var PULLI = '்';

  function matchAt(word, i, table) {
    for (var k = 0; k < table.length; k++) {
      var key = table[k][0];
      if (word.substr(i, key.length) === key) return table[k];
    }
    return null;
  }

  function vowelAt(word, i) { return matchAt(word, i, VOWELS); }
  function consonantAt(word, i) { return matchAt(word, i, CONSONANTS); }

  /* Clusters like nd / mb / ng / nj before a vowel: first letter takes
     pulli, second carries the vowel.  vandhu -> வந்து, inga -> இங்க */
  var CLUSTERS = [
    ['ndh', 'ந', 'த'], ['nth', 'ந', 'த'], ['nd', 'ந', 'த'],
    ['mb', 'ம்'.charAt(0), 'ப'], ['ng', 'ங', 'க'], ['nj', 'ஞ', 'ச'],
    ['mp', 'ம', 'ப'], ['nk', 'ங', 'க']
  ];

  function transliterateWord(raw) {
    var word = String(raw).toLowerCase();
    if (!word) return '';
    if (Object.prototype.hasOwnProperty.call(DICTIONARY, word)) return DICTIONARY[word];
    // Numbers and already-Tamil text pass through untouched.
    if (/^[0-9]+$/.test(word)) return word;
    if (/[\u0B80-\u0BFF]/.test(word)) return raw;

    var out = '';
    var i = 0;
    while (i < word.length) {
      var rest = word.slice(i);

      // Double consonant (kk, tt, pp, mm...): first takes pulli.
      var dbl = rest.match(/^([bcdfghjklmnpqrstvwxyz])\1/);
      if (dbl && vowelAt(word, i + 2)) {
        var dc = consonantAt(word, i);
        if (dc) { out += dc[1] + PULLI; i += 1; continue; }
      }

      // Nasal clusters before a vowel.
      var clustered = false;
      for (var c = 0; c < CLUSTERS.length; c++) {
        var cl = CLUSTERS[c];
        if (rest.indexOf(cl[0]) === 0 && vowelAt(word, i + cl[0].length)) {
          var vAfter = vowelAt(word, i + cl[0].length);
          out += cl[1] + PULLI + cl[2] + vAfter[2];
          i += cl[0].length + vAfter[0].length;
          clustered = true;
          break;
        }
      }
      if (clustered) continue;

      var cons = consonantAt(word, i);
      if (cons) {
        var after = i + cons[0].length;
        var v = vowelAt(word, after);
        if (v) {
          out += cons[1] + v[2];
          i = after + v[0].length;
        } else {
          // Consonant with no vowel: pulli form (word-final or before consonant).
          // Word-final 'n' is usually ன், final 'm' is ம்.
          var base = cons[1];
          if (after >= word.length && cons[0] === 'n') base = 'ன';
          out += base + PULLI;
          i = after;
        }
        continue;
      }

      var vowel = vowelAt(word, i);
      if (vowel) {
        out += vowel[1];
        i += vowel[0].length;
        continue;
      }

      // Unknown character: keep it as-is.
      out += word.charAt(i);
      i += 1;
    }
    return out;
  }

  /* Transliterate a full line, preserving spacing and punctuation. */
  function transliterate(text) {
    return String(text == null ? '' : text).replace(/[A-Za-z]+/g, function (w) {
      return transliterateWord(w);
    });
  }

  return {
    transliterate: transliterate,
    transliterateWord: transliterateWord,
    dictionarySize: Object.keys(DICTIONARY).length
  };
});
