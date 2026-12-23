import { COUNTRY_CONFIGS } from '../data/countries';
import type {
  AudienceKey,
  CategoryKey,
  DialogueBudgetResult,
  EmotionKey,
  LastUsedRecord,
  PackInput,
  ReferenceInput,
  SubtitleStyle,
  TopicIdea,
  VideoPack,
} from '../types';

/** Exact mandatory Eyes Lock wording from the studio specification */
export const EYES_LOCK =
  'eyes completely natural, calm, dry and healthy with clear bright white sclera, NO red eyes, NO bloodshot eyes, NO pink eyelids, NO tears';

/** Exact realism lock details included in every prompt */
export const REALISM_LOCK =
  'Candid iPhone look, visible skin pores, natural skin texture, imperfect teeth/skin, subtle phone noise, imperfect framing, no beauty retouching, no plastic skin, no cartoon/CGI.';

/** Max spoken words allowed per 15-second clip */
export const MAX_WORDS_PER_15S = 35;

/** Words per second implied by 35 words / 15 seconds */
export const WORDS_PER_SECOND = MAX_WORDS_PER_15S / 15;

export function getMaxWordsForDuration(durationSeconds: number): number {
  if (durationSeconds === 15) return 35;
  return Math.round(durationSeconds * WORDS_PER_SECOND);
}

/** Count spoken words accurately, stripping quotes, dashes, and extra symbols */
export function countSpokenWords(text: string): number {
  const cleaned = text
    .replace(/['’‘"“”]/g, '')
    .replace(/[—–]/g, ' ')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/** Evaluate word count vs clip seconds budget */
export function evaluateDialogueBudget(
  spokenText: string,
  durationSeconds: number
): DialogueBudgetResult {
  const words = countSpokenWords(spokenText);
  const maxWords = getMaxWordsForDuration(durationSeconds);
  const estimatedSeconds = Number((words / WORDS_PER_SECOND).toFixed(1));
  const isOk = words <= maxWords;

  return {
    words,
    maxWords,
    durationSeconds,
    estimatedSeconds,
    status: isOk ? 'OK' : 'TOO LONG',
    message: isOk
      ? `${words}/${maxWords} words (~${estimatedSeconds}s for ${durationSeconds}s clip) — fits comfortably`
      : `${words}/${maxWords} words (~${estimatedSeconds}s for ${durationSeconds}s clip) — cut ${words - maxWords} words`,
  };
}

/**
 * Extract spoken dialogue inside single quotes from a generated clip prompt
 * (handles apostrophes inside words like "bank's" or "don't").
 */
export function extractSpokenDialogue(clipPrompt: string): string {
  const matches: string[] = [];
  // Match single-quoted blocks framed by start/whitespace/colon and punctuation/whitespace/end
  const regex = /(?:^|[\s:(])'([^']+(?:'[a-zA-Z]+[^']*)*)'(?=$|[\s.,!?;:)])/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(clipPrompt)) !== null) {
    matches.push(match[1].trim());
  }
  if (matches.length > 0) {
    return matches.join(' ');
  }
  return '';
}

const BRAND_REPLACEMENTS: Array<[RegExp, string, string]> = [
  [/\b(Costa|Starbucks|Pret(?: a Manger)?|Caffe Nero|Greggs|Tim Hortons|Dunkin'?)\b/gi, 'the coffee shop', 'Replaced coffee brand with "the coffee shop"'],
  [/\b(McDonald'?s|Burger King|KFC|Subway|Nando'?s|Wendy'?s|Five Guys)\b/gi, 'the food shop', 'Replaced fast-food brand with "the food shop"'],
  [/\b(Tesco|Sainsbury'?s|Asda|Morrisons|Aldi|Lidl|Waitrose|Walmart|Target|Woolworths|Coles|Carrefour|Auchan|Coop|Conad)\b/gi, 'the supermarket', 'Replaced supermarket name with "the supermarket"'],
  [/\b(Barclays|Lloyds|HSBC|NatWest|Halifax|Santander|Nationwide|Chase|Bank of America|BNP Paribas)\b/gi, 'the local bank', 'Replaced bank brand with "the local bank"'],
  [/\b(British Gas|Octopus Energy|E\.ON|EDF|ScottishPower|OVO|SSE)\b/gi, 'the energy supplier', 'Replaced energy company with "the energy supplier"'],
  [/\b(BBC|ITV|Sky News|CNN|Fox News|TikTok|YouTube|Facebook|Instagram|Google)\b/gi, 'the news', 'Removed platform/channel name'],
  [/\b(Rishi Sunak|Keir Starmer|Boris Johnson|Nigel Farage|Donald Trump|Joe Biden|Emmanuel Macron|Giorgia Meloni)\b/gi, 'those in charge', 'Removed real politician name'],
  [/\b(Conservative|Conservatives|Labour|Reform UK|Lib Dem|Lib Dems|Democrat|Republican|Tories|Tory)\b/gi, 'those running things', 'Removed political party name'],
  [/\b(soldiers killed|dead bodies|murder|shooting|blood|kill yourself|suicide|terrorist|hate crime|slur)\b/gi, 'hard times', 'Softened blocked trigger phrase'],
  [/\b(war veterans|combat troops|old geezer|old biddy|pensioner begging)\b/gi, 'elderly heroes', 'Used Flow-safe phrase ("elderly heroes")'],
  [/\bwatermarked\b|(?:^|\s)follow\s+@[\w.]+|(?:^|\s)@[\w.]+/gi, '', 'Removed watermark or page handle'],
];

/** Clean dialogue for Google Flow safety, generic brands, no logos/politicians/page names */
export function sanitizeFlowSafeWording(text: string): {
  cleaned: string;
  changes: string[];
} {
  let cleaned = text;
  const changes: string[] = [];

  for (const [pattern, replacement, note] of BRAND_REPLACEMENTS) {
    pattern.lastIndex = 0;
    if (pattern.test(cleaned)) {
      pattern.lastIndex = 0;
      cleaned = cleaned.replace(pattern, replacement);
      if (!changes.includes(note)) {
        changes.push(note);
      }
    }
  }

  cleaned = cleaned.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
  return { cleaned, changes };
}

/** Check if user repeated same character/job/city/topic as immediately previous pack */
export function checkRepeatWarning(
  input: Pick<PackInput, 'topic' | 'job' | 'city' | 'age' | 'gender'>,
  lastUsed: LastUsedRecord | null
): string[] {
  if (!lastUsed) return [];
  const warnings: string[] = [];
  const norm = (s: string) => s.trim().toLowerCase();

  if (input.topic && norm(input.topic) === norm(lastUsed.topic)) {
    warnings.push(`Same topic as last video ("${lastUsed.topic}")`);
  }
  if (input.job && norm(input.job) === norm(lastUsed.job)) {
    warnings.push(`Same job as last video ("${lastUsed.job}")`);
  }
  if (input.city && norm(input.city) === norm(lastUsed.city)) {
    warnings.push(`Same city/location as last video ("${lastUsed.city}")`);
  }
  const currentChar = `${input.age}yo ${input.gender} ${input.job}`.trim();
  if (currentChar && norm(currentChar) === norm(lastUsed.character)) {
    warnings.push(`Same character as last video ("${lastUsed.character}")`);
  }

  return warnings;
}

/** Subtitle style description line for Edit Instructions */
export function getSubtitleStyleLabel(style: SubtitleStyle, isUsa = false): string {
  const centreWord = isUsa ? 'center' : 'centre';
  switch (style) {
    case 'yellow-highlight':
      return 'Below middle: bold white words, word-by-word YELLOW highlight, thick black outline, timed to speech, both speakers.';
    case 'center-one-word':
      return `${isUsa ? 'Center' : 'Centre'} exact-reference style: one bold white word at a time with thick black outline, bright highlight flash, tightly timed to speech, both speakers.`;
    case 'green-highlight':
    default:
      return `Below middle: bold white words, word-by-word GREEN highlight, thick black outline, timed to speech, both speakers (or ${centreWord} one-word for exact-reference mode).`;
  }
}

/** Build the Official Edit Style section (mandatory every time) */
export function buildOfficialEditInstructions(options: {
  bannerQuestion: string;
  countryName: string;
  flagLabel: string;
  followLabel: string;
  followingLabel: string;
  subtitleStyle: SubtitleStyle;
  totalDurationSeconds: number;
  isExactReference?: boolean;
}): string {
  const isUsa = options.countryName === 'American';
  const colorWord = isUsa ? 'color' : 'colour';
  const subtitleLine = getSubtitleStyleLabel(options.subtitleStyle, isUsa);
  const modeLabel = options.isExactReference
    ? `Exact-reference single clip (${options.totalDurationSeconds}s)`
    : options.totalDurationSeconds === 30
    ? '30 seconds total (Clip 1 15s + Clip 2 Extend 15s)'
    : `Single clip (${options.totalDurationSeconds}s)`;

  return [
    `OFFICIAL EDIT STYLE — ${modeLabel}`,
    `- Native quality: do NOT change resolution or quality. NO brightness tweaks, NO effects, NO ${colorWord} change.`,
    `- Thumbnail: 1 frame at start (0.03s) + embedded cover.`,
    `- Hook cut first: place the most important hook line first, then full story.`,
    `- Top banner: white rounded question box, bold black ALL-CAPS text: "${options.bannerQuestion.toUpperCase()}" — NO page name anywhere.`,
    `- Animated Follow button (edit only, never in generation prompts): top-right whole video, blue rounded "${options.followLabel}" button with white hand cursor clicking, alternating "${options.followLabel}" and checkmark "${options.followingLabel}" every 1 second.`,
    `- Subtitles: ${subtitleLine}`,
    `- Country flag: circular ${options.flagLabel} flag, bottom-right, medium-big.`,
    `- Audio & loudness: voices + natural ambience ONLY (no music). Match voice pitch + loudness across clips at about -14 LUFS each clip.`,
    `- Delivery: export final MP4 + zip bundle.`,
    `- Frame-check: check start, middle and end frames — eyes natural (NO red eyes), spelling, banner text, flag, dress continuity, ending complete. If dialogue cuts off, HOLD for posting and run the Short Extend Prompt.`,
  ].join('\n');
}

/** Trim a phrase to max N words for crisp thumbnail lines */
export function trimToMaxWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.slice(0, maxWords).join(' ').toUpperCase();
}

function getDefaultClothing(age: string, gender: 'woman' | 'man', category: CategoryKey): string {
  const ageNum = parseInt(age, 10) || 70;
  if (category === 'Pride/Remembrance') {
    return gender === 'man'
      ? 'smart dark tweed jacket with a red poppy pin'
      : 'warm navy wool coat with a red poppy pin and silk scarf';
  }
  if (category === 'Halal/Food Labels') {
    return gender === 'woman'
      ? 'olive everyday jacket and dark headscarf'
      : 'practical dark zip jacket over a collared shirt';
  }
  if (ageNum >= 65) {
    return gender === 'woman'
      ? 'warm purple quilted jacket over a knitted cardigan'
      : 'charcoal wool coat over a knit jumper and flat cap';
  }
  return gender === 'woman'
    ? 'practical olive parka and scarf'
    : 'everyday navy rain jacket and plain jumper';
}

function getExpressionForEmotion(emotion: EmotionKey): string {
  switch (emotion) {
    case 'angry':
      return 'firm determined brow, speaking passionately with raised hand';
    case 'proud':
      return 'warm proud smile, chin up, standing tall and steady';
    case 'sad':
      return 'thoughtful serious expression, emotion in posture and voice only, calm dry eyes';
    case 'happy':
      return 'bright genuine everyday smile, animated and approachable';
    case 'frustrated':
    default:
      return 'candid frustrated expression, gesturing slightly while explaining clearly';
  }
}

function getThumbnailPose(emotion: EmotionKey): string {
  switch (emotion) {
    case 'angry':
      return 'pointing at camera, firm passionate mid-sentence expression';
    case 'proud':
      return 'proud confident gaze straight into lens';
    case 'sad':
      return 'serious direct stare into camera, composed posture';
    case 'happy':
      return 'smiling warmly while pointing directly at camera';
    case 'frustrated':
    default:
      return 'mid-shout, pointing at camera';
  }
}

interface DefaultDialoguePack {
  question: string;
  clip1Answer: string;
  clip2Line: string;
  yesNo: string;
  line1: string;
  line2: string;
}

function buildLocalizedDialogue(input: PackInput): DefaultDialoguePack {
  const cfg = COUNTRY_CONFIGS[input.audience];
  const cur = cfg.currency;
  const isUsa = input.audience === 'usa';
  const topicClean = sanitizeFlowSafeWording(input.topic).cleaned || 'everyday life getting harder';

  if (cfg.language === 'fr') {
    const frMap: Partial<Record<CategoryKey, DefaultDialoguePack>> = {
      'Bank/Post Office': {
        question: 'La fermeture de la banque vous inquiète ?',
        clip1Answer: 'Ils ont fermé notre guichet sans demander. Tout le monde ne veut pas utiliser une application.',
        clip2Line: 'Les anciens ont besoin d’une vraie personne au comptoir, pas d’un écran froid.',
        yesNo: 'Chaque ville doit-elle garder une vraie banque ?',
        line1: 'NOTRE BANQUE',
        line2: 'EST FERMÉE !',
      },
      'Energy Bills': {
        question: 'Comment vont vos factures d’énergie ?',
        clip1Answer: `Ma facture a grimpé de ${cur}150 par mois. Je mets deux pulls avant d’allumer le chauffage.`,
        clip2Line: 'Après cinquante ans de travail, personne ne devrait choisir entre se chauffer et manger.',
        yesNo: 'Faut-il bloquer les factures des retraités ?',
        line1: 'FACTURES EN',
        line2: 'HAUSSE !',
      },
      'NHS': {
        question: 'Arrivez-vous à voir un médecin ici ?',
        clip1Answer: 'J’ai attendu quarante minutes au téléphone pour rien. On a cotisé toute notre vie.',
        clip2Line: 'Nos aînés méritent un vrai rendez-vous médical sans supplier au téléphone.',
        yesNo: 'Les retraités doivent-ils passer en priorité ?',
        line1: 'PLUS DE',
        line2: 'MÉDECIN ICI !',
      },
      'Christmas': {
        question: 'Qu’est-ce qui vous attriste à Noël ?',
        clip1Answer: 'Trop d’anciens passent Noël seuls alors que les rues sont pleines mais froides.',
        clip2Line: 'Frapper cinq minutes à la porte d’un voisin ne coûte rien mais change tout.',
        yesNo: 'Faut-il visiter un voisin seul à Noël ?',
        line1: 'SEUL À',
        line2: 'NOËL ?!',
      },
      'Pride/Remembrance': {
        question: 'Pourquoi le souvenir reste-t-il important ?',
        clip1Answer: 'Parce que nos héros ont tout donné pour notre pays. Il faut transmettre cette fierté.',
        clip2Line: 'Nous leur devons du respect et la mémoire transmise à chaque jeune.',
        yesNo: 'Faut-il enseigner le souvenir à l’école ?',
        line1: 'RESPECT À',
        line2: 'NOS HÉROS !',
      },
      'Halal/Food Labels': {
        question: 'Les étiquettes alimentaires sont-elles claires ?',
        clip1Answer: 'Non, c’est écrit trop petit. Chaque client veut savoir clairement ce qu’il achète.',
        clip2Line: 'Une étiquette simple et lisible aide toutes les familles à faire confiance au magasin.',
        yesNo: 'Faut-il des étiquettes plus grandes et claires ?',
        line1: 'ÉTIQUETTES',
        line2: 'PLUS CLAIRES !',
      },
      'Safety': {
        question: 'Vous sentez-vous en sécurité le soir ?',
        clip1Answer: 'Pas comme avant. Les rues sombres font peur aux anciens dès la tombée de la nuit.',
        clip2Line: 'Chacun mérite de marcher dans son quartier en toute tranquillité.',
        yesNo: 'Faut-il plus de patrouilles et d’éclairage ?',
        line1: 'EN SÉCURITÉ',
        line2: 'LA NUIT ?',
      },
    };
    return (
      frMap[input.category] || {
        question: 'Qu’en pensez-vous aujourd’hui ?',
        clip1Answer: `Honnêtement, c’est inadmissible. Les prix grimpent de ${cur}150 par mois et personne n’écoute les anciens.`,
        clip2Line: 'J’ai travaillé toute ma vie pour mon pays et aujourd’hui on nous oublie.',
        yesNo: input.customYesNo || 'Les anciens méritent-ils plus de respect ?',
        line1: 'TROP C’EST',
        line2: 'TROP ICI !',
      }
    );
  }

  if (cfg.language === 'it') {
    const itMap: Partial<Record<CategoryKey, DefaultDialoguePack>> = {
      'Bank/Post Office': {
        question: 'Come vi colpisce la banca chiusa?',
        clip1Answer: 'Hanno chiuso lo sportello senza chiedere. Non tutti vogliono usare solo lo smartphone.',
        clip2Line: 'Gli anziani hanno bisogno di una persona vera, non di uno schermo freddo.',
        yesNo: 'Ogni paese deve tenere una banca aperta?',
        line1: 'BANCA CHIUSA',
        line2: 'PER SEMPRE!',
      },
      'Energy Bills': {
        question: 'Come vanno le bollette quest’inverno?',
        clip1Answer: `La bolletta è salita di ${cur}150 al mese. Metto due maglioni prima di accendere.`,
        clip2Line: 'Dopo una vita di lavoro nessuno dovrebbe scegliere tra luce e cibo.',
        yesNo: 'Vanno bloccate le bollette per i pensionati?',
        line1: 'BOLLETTE',
        line2: 'ALLE STELLE!',
      },
      'NHS': {
        question: 'Riuscite a prenotare una visita qui?',
        clip1Answer: 'Aspettare mesi per una visita è assurdo. Abbiamo pagato tasse per quarant’anni.',
        clip2Line: 'Chi è anziano merita cure rapide e rispetto davanti a uno sportello.',
        yesNo: 'I pensionati devono avere priorità sanitaria?',
        line1: 'ATTESE',
        line2: 'INFINITE!',
      },
      'Christmas': {
        question: 'Cosa le pesa di più a Natale?',
        clip1Answer: 'Troppi anziani passano il Natale da soli mentre nessuno bussa più alla porta.',
        clip2Line: 'Un saluto di cinque minuti a un vicino costa zero e riempie il cuore.',
        yesNo: 'Dovremmo passare da un vicino solo a Natale?',
        line1: 'SOLI A',
        line2: 'NATALE?!',
      },
      'Pride/Remembrance': {
        question: 'Perché conta ancora la memoria?',
        clip1Answer: 'Perché i nostri eroi hanno dato tutto per il Paese e meritano rispetto vero.',
        clip2Line: 'Dobbiamo raccontare ai giovani il valore del lavoro e del sacrificio.',
        yesNo: 'La memoria va insegnata in ogni scuola?',
        line1: 'ONORE AI',
        line2: 'NOSTRI EROI!',
      },
      'Halal/Food Labels': {
        question: 'Le etichette del cibo sono chiare?',
        clip1Answer: 'No, sono troppo piccole. Ogni famiglia ha diritto a leggere subito l’origine.',
        clip2Line: 'Etichette grandi e oneste aiutano tutti a comprare con serenità.',
        yesNo: 'Servono etichette più grandi e leggibili?',
        line1: 'ETICHETTE',
        line2: 'PIÙ CHIARE!',
      },
      'Safety': {
        question: 'Si sente sicuro la sera qui?',
        clip1Answer: 'Non come una volta. Con le strade buie gli anziani rientrano presto.',
        clip2Line: 'Tutti meritano di camminare sereni nel proprio quartiere ogni sera.',
        yesNo: 'Servono più luci e controlli di sera?',
        line1: 'SICURI DI',
        line2: 'SERA QUI?',
      },
    };
    return (
      itMap[input.category] || {
        question: 'Cosa ne pensa oggi?',
        clip1Answer: `Sinceramente è assurdo. Le bollette salgono di ${cur}150 al mese e nessuno ascolta chi ha lavorato una vita.`,
        clip2Line: 'Ho dato tutto per il mio Paese e adesso ci lasciano soli ogni giorno.',
        yesNo: input.customYesNo || 'Gli anziani meritano più rispetto oggi?',
        line1: 'NON È',
        line2: 'GIUSTO!',
      }
    );
  }

  const labelWord = isUsa ? 'labeled' : 'labelled';
  const olderWord = isUsa ? 'seniors' : 'pensioners';
  const hoodWord = isUsa ? 'neighborhood' : 'neighbourhood';
  const neighborWord = isUsa ? 'neighbor' : 'neighbour';
  const groceryWord = isUsa ? 'grocery store' : 'supermarket';

  // English variants (UK 60+, UK General, USA, Australia)
  switch (input.category) {
    case 'Bank/Post Office':
      return {
        question: 'How does the bank closing affect you?',
        clip1Answer: `They shut our counter without asking. Not everyone wants phone apps after working all my old job years.`,
        clip2Line: `Folks need a real person behind the desk, not a blank screen and a bus ride away.`,
        yesNo: 'Should every town keep a local bank open?',
        line1: "OUR BANK'S",
        line2: 'GONE NOW!',
      };
    case 'Energy Bills':
      return {
        question: 'How are your winter energy bills?',
        clip1Answer: `My bill jumped ${cur}40 a month overnight. I sit in a thick coat before touching the dial.`,
        clip2Line: `After fifty years working, nobody should choose between turning on the heating or buying food.`,
        yesNo: `Should energy bills be capped for ${olderWord}?`,
        line1: 'BILLS UP',
        line2: 'EVERY MONTH?!',
      };
    case 'Pride/Remembrance':
      return {
        question: 'Why does remembrance still matter to you?',
        clip1Answer: `Because real heroes gave everything while serving my country. My old job taught me pride and gratitude.`,
        clip2Line: `We owe it to them to stand tall, remember properly, and teach every young person why.`,
        yesNo: 'Should schools teach remembrance every year?',
        line1: 'REMEMBER',
        line2: 'OUR HEROES!',
      };
    case 'NHS':
      return {
        question: 'Can you actually see a doctor today?',
        clip1Answer: `I rang forty minutes at eight sharp and heard nothing left. We paid in our whole lives.`,
        clip2Line: `Older folks deserve to see a real doctor face to face without begging on a phone line.`,
        yesNo: 'Should older patients get same-day appointments?',
        line1: 'NO DOCTOR',
        line2: 'WHEN NEEDED?!',
      };
    case 'Christmas':
      return {
        question: 'What worries you most this Christmas?',
        clip1Answer: `Half the street barely says hello anymore. Some elderly folks sit alone all day in this ${hoodWord}.`,
        clip2Line: `A five-minute knock on a ${neighborWord}’s door costs nothing and means the absolute world.`,
        yesNo: `Should we check on lonely ${neighborWord}s this winter?`,
        line1: 'ALONE AT',
        line2: 'CHRISTMAS?!',
      };
    case 'Elderly Respect':
      return {
        question: 'Do older people still get proper respect?',
        clip1Answer: `Honestly, manners have slipped. People stare at phones instead of offering a seat or a quick hello.`,
        clip2Line: `Our generation built these towns and worked hard. A bit of simple respect goes a long way.`,
        yesNo: 'Have we lost respect for our elders?',
        line1: 'WHERE IS',
        line2: 'THE RESPECT?!',
      };
    case 'Halal/Food Labels':
      return {
        question: 'Are food labels clear enough here?',
        clip1Answer: `No, it is not ${labelWord} clearly at all. Every shopper just wants honest words right on the front.`,
        clip2Line: `Whether it is halal or where it came from, clear labels help every single family shop right.`,
        yesNo: 'Should shops print big clear food labels?',
        line1: 'LABEL IT',
        line2: 'CLEARLY!',
      };
    case 'Safety':
      return {
        question: 'Do you feel safe walking here at night?',
        clip1Answer: `Not like years ago. Dim street lights and empty patrols make older ${neighborWord}s rush home before five.`,
        clip2Line: `Every person deserves to walk to the local shops and back feeling calm and properly looked after.`,
        yesNo: 'Do we need brighter streets and foot patrols?',
        line1: 'SAFE AFTER',
        line2: 'DARK?!',
      };
    case 'Cost of Living':
      return {
        question: 'What shocked you most at the shops?',
        clip1Answer: `A tiny basket cost ${cur}28 at the ${groceryWord}. Shrink the pack, raise the price, think we miss it.`,
        clip2Line: `Ordinary hardworking folks and older ${olderWord} cannot keep stretching the same coin every week.`,
        yesNo: 'Have everyday shop prices gone too far?',
        line1: `${cur}28 FOR`,
        line2: 'ONE BASKET?!',
      };
    default: {
      const shortWords = topicClean.split(/\s+/).slice(0, 3).join(' ');
      return {
        question: 'What do you honestly think about this?',
        clip1Answer: `It is not right. Everyday folks talk about ${topicClean} and wonder why nobody actually listens anymore.`,
        clip2Line: `After years of hard work at my old job, we deserve straight answers and plain common sense.`,
        yesNo: 'Do you agree things must change now?',
        line1: trimToMaxWords(shortWords || 'SPEAK UP', 4),
        line2: 'FAIR OR NOT?',
      };
    }
  }
}

/** Generate the exact Short Extend Prompt for when a clip ending gets cut off */
export function buildShortExtendPrompt(options: {
  characterShort: string;
  emotion: EmotionKey;
  yesNoQuestion: string;
  endingLine: string;
}): string {
  return `Continue the exact same shot, same ${options.characterShort}, same clothing, same location, same camera framing, no cuts, no zooms. Turn and point DIRECTLY at camera with ${options.emotion} energy, exact dialogue: '${options.yesNoQuestion} ${options.endingLine}' Hold direct stare and pointing finger for the final second. Natural ambience only, no background music, no narration. ${EYES_LOCK}. No text, no subtitles, no banner, no watermark, no logos.`;
}

/** Build the complete Caption + Pinned Comment block */
export function generateCaptionOutput(input: {
  hookQuote: string;
  secondQuote: string;
  yesNoQuestion: string;
  audience: AudienceKey;
  flagOverrideEmoji?: string;
}): { uploadCaption: string; pinnedComment: string; hashtags: string[] } {
  const cfg = COUNTRY_CONFIGS[input.audience];
  const flag = input.flagOverrideEmoji || cfg.flagEmoji;
  const q1 = input.hookQuote.trim().replace(/^["']|["']$/g, '');
  const q2 = input.secondQuote.trim().replace(/^["']|["']$/g, '');
  const yn = input.yesNoQuestion.trim();
  const questionWithMark = yn.endsWith('?') ? yn : `${yn}?`;

  const lines = [
    `${flag} "${q1}"`,
    '',
    q2 ? `"${q2}"` : '',
    '',
    `${questionWithMark} ${cfg.commentCta} — ${cfg.yesNoLabel}!`,
    '',
    cfg.defaultHashtags.slice(0, 6).join(' '),
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const pinnedComment = `${cfg.pinnedPrefix} ${questionWithMark.replace(/\?$/, '')} - ${cfg.yesNoLabel}?`;

  return {
    uploadCaption: lines.join('\n').trim(),
    pinnedComment,
    hashtags: cfg.defaultHashtags.slice(0, 6),
  };
}

/** Generate a complete 6-section VideoPack from Tab 1 inputs */
export function generateFullPack(input: PackInput): VideoPack {
  const cfg = COUNTRY_CONFIGS[input.audience];
  const defaults = buildLocalizedDialogue(input);

  const safeTopic = sanitizeFlowSafeWording(input.topic);
  const age = input.age.trim() || '78';
  const genderWord = input.gender === 'woman' ? 'woman' : 'man';
  const pronoun = input.gender === 'woman' ? 'her' : 'him';
  const jobClean = sanitizeFlowSafeWording(input.job).cleaned || 'retired local worker';
  const cityClean = input.city.trim() || cfg.defaultCity;
  const locationText = input.locationDetail?.trim()
    ? `${input.locationDetail.trim()} in ${cityClean}`
    : `on a busy high street pavement in ${cityClean}`;
  const clothing =
    input.clothing?.trim() || getDefaultClothing(age, input.gender, input.category);
  const characterShort = `${age}-year-old ${genderWord} (${jobClean})`;
  const expression = getExpressionForEmotion(input.emotion);
  const thumbPose = getThumbnailPose(input.emotion);
  const subtitleStyle: SubtitleStyle = input.subtitleStyle || 'green-highlight';

  const question = sanitizeFlowSafeWording(input.customQuestion || defaults.question).cleaned;
  const clip1Answer = sanitizeFlowSafeWording(
    input.customClip1Answer || defaults.clip1Answer
  ).cleaned;
  const clip2Line = sanitizeFlowSafeWording(input.customClip2Line || defaults.clip2Line).cleaned;
  const yesNoQuestion = sanitizeFlowSafeWording(
    input.customYesNo || defaults.yesNo
  ).cleaned;
  const yesNoWithMark = yesNoQuestion.endsWith('?') ? yesNoQuestion : `${yesNoQuestion}?`;

  const line1 = trimToMaxWords(defaults.line1, 4);
  const line2 = trimToMaxWords(defaults.line2, 4);
  const isSplit = input.durationMode === '30s-split';
  const singleDuration = isSplit ? 15 : parseInt(input.durationMode.replace('s', ''), 10) || 15;
  const totalDurationSeconds = isSplit ? 30 : singleDuration;

  const characterPrompt = `Photorealistic vertical 9:16 smartphone photo, first frame of a viral ${cfg.countryName} street interview video. A ${age}-year-old ${genderWord}, ${jobClean}, wearing ${clothing}, standing ${locationText}, ${expression}, speaking into a plain black fuzzy interview microphone held in from the bottom right, no logo on microphone. Behind ${pronoun} ${cfg.backgroundDetail}. ${REALISM_LOCK} ${EYES_LOCK}. No text, no subtitles, no watermark, no logos.`;

  const thumbnailPrompt = `Photorealistic vertical 9:16 thumbnail using the exact same ${characterShort} from the character image, same face, same clothing, same location. Face large and sharp, ${thumbPose}. ${EYES_LOCK}. Huge bold text at the top in two lines with thick black outline, readable on a phone, not covering faces: first line in white "${line1}" second line in bright yellow "${line2}" No other text, no watermark, no logos.`;

  let clip1Prompt: string;
  let clip1Spoken: string;
  let clip2Prompt: string;
  let clip2Spoken: string;

  if (isSplit) {
    clip1Spoken = `${question} ${clip1Answer}`;
    clip2Spoken = `${clip2Line} ${yesNoWithMark} ${cfg.endingLine}`;

    clip1Prompt = `Photorealistic vertical 9:16 smartphone video, 15 seconds, ONE continuous handheld shot, no cuts, no zooms, slight natural shake, starting exactly from the character image. Same ${characterShort}, same clothing, same location, plain black fuzzy microphone from bottom right, no logo. Conversational interview, exact dialogue: Interviewer off-camera asks: '${question}' ${age}-year-old ${genderWord} answers ${input.emotion} in a ${cfg.accent} accent: '${clip1Answer}' Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;

    clip2Prompt = `Continue the exact same shot, same ${characterShort}, same clothing, same location, same camera framing, no cuts, no zooms. ${age}-year-old ${genderWord} continues ${input.emotion}, then turns and points DIRECTLY at camera for the ending, exact dialogue: '${clip2Line}' Then to camera: '${yesNoWithMark} ${cfg.endingLine}' Hold direct stare and pointing finger for the final second. Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;
  } else {
    clip1Spoken = `${question} ${clip1Answer} ${yesNoWithMark} ${cfg.endingLine}`;
    clip2Spoken = '';

    clip1Prompt = `Photorealistic vertical 9:16 smartphone video, ${singleDuration} seconds, ONE continuous handheld shot, no cuts, no zooms, slight natural shake, starting exactly from the character image. Same ${characterShort}, same clothing, same location, plain black fuzzy microphone from bottom right, no logo. Conversational interview, exact dialogue: Interviewer off-camera asks: '${question}' ${age}-year-old ${genderWord} answers ${input.emotion} in a ${cfg.accent} accent: '${clip1Answer}' Then turns and points DIRECTLY at camera: '${yesNoWithMark} ${cfg.endingLine}' Hold direct stare and pointing finger for the final second. Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;

    clip2Prompt = `Single-clip mode (${singleDuration}s) selected — no Clip 2 required. If dialogue cuts off in generation, use the backup Extend prompt below:\n\n${buildShortExtendPrompt({ characterShort, emotion: input.emotion, yesNoQuestion: yesNoWithMark, endingLine: cfg.endingLine })}`;
  }

  const editInstructions = buildOfficialEditInstructions({
    bannerQuestion: yesNoWithMark,
    countryName: cfg.countryName,
    flagLabel: input.flagOverride === 'pl' ? 'UK / Poland' : cfg.countryName,
    followLabel: cfg.followLabel,
    followingLabel: cfg.followingLabel,
    subtitleStyle,
    totalDurationSeconds,
  });

  const captionData = generateCaptionOutput({
    hookQuote: clip1Answer,
    secondQuote: clip2Line,
    yesNoQuestion: yesNoWithMark,
    audience: input.audience,
  });

  const title = `${line1} ${line2}`.trim();
  const shortExtendPrompt = buildShortExtendPrompt({
    characterShort,
    emotion: input.emotion,
    yesNoQuestion: yesNoWithMark,
    endingLine: cfg.endingLine,
  });

  return {
    id: `pack-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    createdAt: new Date().toISOString(),
    audience: input.audience,
    countryFlag: input.flagOverride || cfg.flagCode,
    category: input.category,
    durationMode: input.durationMode,
    totalDurationSeconds,
    subtitleStyle,
    bannerQuestion: yesNoWithMark.toUpperCase(),
    thumbnailLine1: line1,
    thumbnailLine2: line2,
    hookQuote: clip1Answer,
    secondQuote: clip2Line,
    yesNoQuestion: yesNoWithMark,
    characterSummary: `${age}yo ${genderWord}, ${jobClean}, ${clothing}`,
    city: cityClean,
    job: jobClean,
    topic: safeTopic.cleaned || input.topic,
    emotion: input.emotion,
    sections: {
      characterPrompt,
      thumbnailPrompt,
      clip1Prompt,
      clip1Seconds: isSplit ? 15 : singleDuration,
      clip1Spoken,
      clip2Prompt,
      clip2Seconds: isSplit ? 15 : 0,
      clip2Spoken,
      editInstructions,
      uploadCaption: captionData.uploadCaption,
      pinnedComment: captionData.pinnedComment,
    },
    shortExtendPrompt,
  };
}

/** Generate an exact-reference single-clip pack with safe-word cleaning & summary line */
export function generateExactReferencePack(input: ReferenceInput): VideoPack {
  const cfg = COUNTRY_CONFIGS[input.audience];
  const durationSeconds = parseInt(input.duration.replace('s', ''), 10) || 15;
  const charClean = sanitizeFlowSafeWording(input.characterDescription);
  const locClean = sanitizeFlowSafeWording(input.location);
  const dlgClean = sanitizeFlowSafeWording(input.exactDialogue);
  const endClean = sanitizeFlowSafeWording(input.ending);

  const allChanges = Array.from(
    new Set([...charClean.changes, ...locClean.changes, ...dlgClean.changes, ...endClean.changes])
  );
  const safeChangesSummary =
    allChanges.length > 0
      ? `Safe wording changes applied: ${allChanges.join('; ')}.`
      : 'Safe wording check passed: no brand names, logos, politicians, or blocked words detected.';

  const characterDesc = charClean.cleaned || '70-year-old local resident wearing a practical dark jacket';
  const locationDesc = locClean.cleaned || `on a wet high street pavement in ${cfg.defaultCity}`;
  const endingRaw = endClean.cleaned || `Do you agree? ${cfg.endingLine}`;
  const dialogueCore = dlgClean.cleaned || 'Things have changed too fast and nobody asks ordinary folks anymore.';
  const bannerQuestion = (
    input.bannerQuestion?.trim() ||
    endingRaw.replace(cfg.endingLine, '').trim() ||
    'DO YOU AGREE WITH THIS?'
  ).replace(/\.$/, '');
  const bannerWithMark = bannerQuestion.endsWith('?') ? bannerQuestion : `${bannerQuestion}?`;

  const spokenFull = `${dialogueCore} ${endingRaw}`.trim();
  const hookWords = dialogueCore.split(/\s+/).filter(Boolean);
  const line1 = trimToMaxWords(hookWords.slice(0, 4).join(' ') || 'EXACT HOOK', 4);
  const line2 = trimToMaxWords(hookWords.slice(4, 8).join(' ') || 'YES OR NO?', 4);
  const emotion: EmotionKey = input.emotion || 'frustrated';

  const characterPrompt = `Photorealistic vertical 9:16 smartphone photo, first frame of a viral ${cfg.countryName} street interview video. A ${characterDesc}, standing ${locationDesc}, ${getExpressionForEmotion(emotion)}, speaking into a plain black fuzzy interview microphone held in from the bottom right, no logo on microphone. Behind the subject ${cfg.backgroundDetail}. ${REALISM_LOCK} ${EYES_LOCK}. No text, no subtitles, no watermark, no logos.`;

  const thumbnailPrompt = `Photorealistic vertical 9:16 thumbnail using the exact same ${characterDesc} from the character image, same face, same clothing, same location. Face large and sharp, ${getThumbnailPose(emotion)}. ${EYES_LOCK}. Huge bold text at the top in two lines with thick black outline, readable on a phone, not covering faces: first line in white "${line1}" second line in bright yellow "${line2}" No other text, no watermark, no logos.`;

  const clip1Prompt = `Photorealistic vertical 9:16 smartphone video, ${durationSeconds} seconds, ONE continuous handheld shot, no cuts, no zooms, slight natural shake, starting exactly from the character image. Same ${characterDesc}, same clothing, same location, plain black fuzzy microphone from bottom right, no logo. Exact-reference pacing, exact dialogue in a ${cfg.accent} accent: '${dialogueCore}' Then turns and points DIRECTLY at camera for the ending: '${endingRaw}' Hold direct stare and pointing finger for the final second. Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;

  const shortExtendPrompt = buildShortExtendPrompt({
    characterShort: characterDesc,
    emotion,
    yesNoQuestion: bannerWithMark,
    endingLine: cfg.endingLine,
  });

  const clip2Prompt = `Exact-reference single clip mode (${durationSeconds}s) — no Clip 2 needed when the full dialogue finishes inside ${durationSeconds} seconds. If ending cuts off, run this short Extend prompt:\n\n${shortExtendPrompt}`;

  const editInstructions = buildOfficialEditInstructions({
    bannerQuestion: bannerWithMark,
    countryName: cfg.countryName,
    flagLabel: cfg.countryName,
    followLabel: cfg.followLabel,
    followingLabel: cfg.followingLabel,
    subtitleStyle: input.subtitleStyle,
    totalDurationSeconds: durationSeconds,
    isExactReference: true,
  });

  const captionData = generateCaptionOutput({
    hookQuote: dialogueCore,
    secondQuote: '',
    yesNoQuestion: bannerWithMark,
    audience: input.audience,
  });

  return {
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: `EXACT: ${line1} ${line2}`.trim(),
    createdAt: new Date().toISOString(),
    audience: input.audience,
    countryFlag: cfg.flagCode,
    category: input.category || 'Custom',
    durationMode: input.duration,
    totalDurationSeconds: durationSeconds,
    isExactReference: true,
    safeChangesSummary,
    subtitleStyle: input.subtitleStyle,
    bannerQuestion: bannerWithMark.toUpperCase(),
    thumbnailLine1: line1,
    thumbnailLine2: line2,
    hookQuote: dialogueCore,
    secondQuote: '',
    yesNoQuestion: bannerWithMark,
    characterSummary: characterDesc,
    city: locationDesc,
    job: 'reference character',
    topic: bannerWithMark,
    emotion,
    sections: {
      characterPrompt,
      thumbnailPrompt,
      clip1Prompt,
      clip1Seconds: durationSeconds,
      clip1Spoken: spokenFull,
      clip2Prompt,
      clip2Seconds: 0,
      clip2Spoken: '',
      editInstructions,
      uploadCaption: captionData.uploadCaption,
      pinnedComment: captionData.pinnedComment,
    },
    shortExtendPrompt,
  };
}

/** Rotate 10 viral topics, strictly skipping IDs/topics seen last time when possible */
export function rotateTopicIdeas(
  pool: TopicIdea[],
  excludeIds: string[],
  lastUsedTopic?: string,
  count = 10
): TopicIdea[] {
  const excludeSet = new Set(excludeIds);
  const lastNorm = (lastUsedTopic || '').trim().toLowerCase();

  const fresh = pool.filter(
    (item) => !excludeSet.has(item.id) && item.topic.toLowerCase() !== lastNorm
  );
  const fallback = pool.filter(
    (item) => item.topic.toLowerCase() !== lastNorm && !fresh.some((f) => f.id === item.id)
  );

  const combined = [...fresh, ...fallback];
  return combined.slice(0, Math.min(count, combined.length));
}

/** Format a complete pack as clean plain-text .txt download */
export function formatPackAsTxt(pack: VideoPack): string {
  const lines = [
    `UK VIRAL STREET INTERVIEW STUDIO — VIDEO PACK`,
    `==================================================`,
    `TITLE: ${pack.title}`,
    `CREATED: ${new Date(pack.createdAt).toLocaleString()}`,
    `COUNTRY / AUDIENCE: ${COUNTRY_CONFIGS[pack.audience].label}`,
    `DURATION: ${pack.totalDurationSeconds}s (${pack.durationMode === '30s-split' ? 'Clip 1 15s + Clip 2 Extend 15s' : `Single Clip ${pack.totalDurationSeconds}s`})`,
    `CATEGORY: ${pack.category}`,
    `CHARACTER: ${pack.characterSummary}`,
    `LOCATION: ${pack.city}`,
  ];

  if (pack.safeChangesSummary) {
    lines.push(`SAFE CHANGES: ${pack.safeChangesSummary}`);
  }

  lines.push(
    ``,
    `1) CHARACTER 1ST-FRAME IMAGE PROMPT`,
    `--------------------------------------------------`,
    pack.sections.characterPrompt,
    ``,
    `2) THUMBNAIL PROMPT`,
    `--------------------------------------------------`,
    pack.sections.thumbnailPrompt,
    ``,
    `3) CLIP 1 PROMPT FOR GOOGLE FLOW (${pack.sections.clip1Seconds}s)`,
    `--------------------------------------------------`,
    pack.sections.clip1Prompt,
    ``,
    `4) CLIP 2 / EXTEND PROMPT FOR GOOGLE FLOW (${pack.sections.clip2Seconds > 0 ? `${pack.sections.clip2Seconds}s` : 'Backup Extend'})`,
    `--------------------------------------------------`,
    pack.sections.clip2Prompt,
    ``,
    `5) EDIT INSTRUCTIONS (OFFICIAL STYLE)`,
    `--------------------------------------------------`,
    pack.sections.editInstructions,
    ``,
    `6) UPLOAD CAPTION + PINNED COMMENT`,
    `--------------------------------------------------`,
    pack.sections.uploadCaption,
    ``,
    `PINNED COMMENT:`,
    pack.sections.pinnedComment,
    ``
  );

  return lines.join('\n');
}

/** Format pack as structured JSON string */
export function formatPackAsJson(pack: VideoPack): string {
  return JSON.stringify(pack, null, 2);
}
