import type { VideoPack } from '../types';
import {
  EYES_LOCK,
  REALISM_LOCK,
  buildOfficialEditInstructions,
  buildShortExtendPrompt,
  generateCaptionOutput,
} from '../utils/studioLogic';

function makeExamplePack(params: {
  id: string;
  title: string;
  createdAt: string;
  category: VideoPack['category'];
  audience: VideoPack['audience'];
  countryFlag: VideoPack['countryFlag'];
  emotion: VideoPack['emotion'];
  line1: string;
  line2: string;
  characterSummary: string;
  characterShort: string;
  pronoun: 'her' | 'him';
  city: string;
  locationText: string;
  backgroundDetail: string;
  accent: string;
  pose: string;
  question: string;
  clip1Answer: string;
  clip2Line: string;
  yesNoQuestion: string;
  topic: string;
  job: string;
  flagLabel: string;
}): VideoPack {
  const endingLine = 'Yes or no? Tell me in the comments!';
  const characterPrompt = `Photorealistic vertical 9:16 smartphone photo, first frame of a viral UK street interview video. A ${params.characterSummary}, standing ${params.locationText}, candid ${params.emotion} expression, speaking into a plain black fuzzy interview microphone held in from the bottom right, no logo on microphone. Behind ${params.pronoun} ${params.backgroundDetail}. ${REALISM_LOCK} ${EYES_LOCK}. No text, no subtitles, no watermark, no logos.`;

  const thumbnailPrompt = `Photorealistic vertical 9:16 thumbnail using the exact same ${params.characterShort} from the character image, same face, same clothing, same location. Face large and sharp, ${params.pose}. ${EYES_LOCK}. Huge bold text at the top in two lines with thick black outline, readable on a phone, not covering faces: first line in white "${params.line1}" second line in bright yellow "${params.line2}" No other text, no watermark, no logos.`;

  const clip1Prompt = `Photorealistic vertical 9:16 smartphone video, 15 seconds, ONE continuous handheld shot, no cuts, no zooms, slight natural shake, starting exactly from the character image. Same ${params.characterShort}, same clothing, same location, plain black fuzzy microphone from bottom right, no logo. Conversational interview, exact dialogue: Interviewer off-camera asks: '${params.question}' ${params.characterShort} answers ${params.emotion} in a ${params.accent} accent: '${params.clip1Answer}' Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;

  const clip2Prompt = `Continue the exact same shot, same ${params.characterShort}, same clothing, same location, same camera framing, no cuts, no zooms. ${params.characterShort} continues ${params.emotion}, then turns and points DIRECTLY at camera for the ending, exact dialogue: '${params.clip2Line}' Then to camera: '${params.yesNoQuestion} ${endingLine}' Hold direct stare and pointing finger for the final second. Natural ambience only, no background music, no narration. ${EYES_LOCK}. ${REALISM_LOCK} No text, no subtitles, no banner, no watermark, no logos.`;

  const editInstructions = buildOfficialEditInstructions({
    bannerQuestion: params.yesNoQuestion,
    countryName: 'UK',
    flagLabel: params.flagLabel,
    followLabel: '+ Follow',
    followingLabel: 'Following',
    subtitleStyle: 'green-highlight',
    totalDurationSeconds: 30,
  });

  const captionData = generateCaptionOutput({
    hookQuote: params.clip1Answer,
    secondQuote: params.clip2Line,
    yesNoQuestion: params.yesNoQuestion,
    audience: params.audience,
    flagOverrideEmoji: params.countryFlag === 'pl' ? '🇬🇧 🇵🇱' : '🇬🇧',
  });

  return {
    id: params.id,
    title: params.title,
    createdAt: params.createdAt,
    audience: params.audience,
    countryFlag: params.countryFlag,
    category: params.category,
    durationMode: '30s-split',
    totalDurationSeconds: 30,
    isExample: true,
    subtitleStyle: 'green-highlight',
    bannerQuestion: params.yesNoQuestion.toUpperCase(),
    thumbnailLine1: params.line1,
    thumbnailLine2: params.line2,
    hookQuote: params.clip1Answer,
    secondQuote: params.clip2Line,
    yesNoQuestion: params.yesNoQuestion,
    characterSummary: params.characterSummary,
    city: params.city,
    job: params.job,
    topic: params.topic,
    emotion: params.emotion,
    sections: {
      characterPrompt,
      thumbnailPrompt,
      clip1Prompt,
      clip1Seconds: 15,
      clip1Spoken: `${params.question} ${params.clip1Answer}`,
      clip2Prompt,
      clip2Seconds: 15,
      clip2Spoken: `${params.clip2Line} ${params.yesNoQuestion} ${endingLine}`,
      editInstructions,
      uploadCaption: captionData.uploadCaption,
      pinnedComment: captionData.pinnedComment,
    },
    shortExtendPrompt: buildShortExtendPrompt({
      characterShort: params.characterShort,
      emotion: params.emotion,
      yesNoQuestion: params.yesNoQuestion,
      endingLine,
    }),
  };
}

export const BUILT_IN_EXAMPLE_PACKS: VideoPack[] = [
  makeExamplePack({
    id: 'ex-1-bank-gone',
    title: "OUR BANK'S GONE!",
    createdAt: '2026-12-20T09:00:00.000Z',
    category: 'Bank/Post Office',
    audience: 'uk-60',
    countryFlag: 'uk',
    emotion: 'frustrated',
    line1: "OUR BANK'S",
    line2: 'GONE NOW!',
    characterSummary: '84-year-old woman wearing a purple quilted jacket and knitted scarf',
    characterShort: '84-year-old woman in purple jacket',
    pronoun: 'her',
    city: 'Wigan high street',
    locationText: 'on a damp high street outside a shuttered bank doorway in Wigan',
    backgroundDetail:
      'wet British pavement, classic red double-decker bus blurred behind, brick high street shops with unreadable signs, blurred pedestrians',
    accent: 'warm Northern British working-class',
    pose: 'pointing at camera, firm passionate mid-sentence look',
    question: 'Why are you upset today?',
    clip1Answer:
      'Our bank shut last Friday. I am eighty-four, I want to talk to a real person, not a phone screen.',
    clip2Line:
      'I worked all my old job years and now I need two buses just to draw cash.',
    yesNoQuestion: 'Should every high street keep one real bank?',
    topic: 'High street bank closing leaving 84yo residents without cash counter',
    job: 'retired shopkeeper',
    flagLabel: 'UK',
  }),
  makeExamplePack({
    id: 'ex-2-electricity-up',
    title: 'ELECTRICITY UP 26% IN JANUARY?!',
    createdAt: '2026-12-19T14:30:00.000Z',
    category: 'Energy Bills',
    audience: 'uk-60',
    countryFlag: 'uk',
    emotion: 'angry',
    line1: 'ELECTRICITY UP',
    line2: '26% JANUARY?!',
    characterSummary: '81-year-old man wearing a dark wool coat with a red poppy pin',
    characterShort: '81-year-old man with poppy pin',
    pronoun: 'him',
    city: 'Sunderland town street',
    locationText: 'along a damp town street outside stone shops in Sunderland',
    backgroundDetail:
      'wet pavement, red double-decker bus blurred in distance, overcast British town street, blurred shoppers',
    accent: 'plain-spoken North East British',
    pose: 'pointing at camera, mid-shout',
    question: 'Did you see the new energy bill?',
    clip1Answer:
      'Twenty-six percent up in January. After serving my country and working hard, I sit wearing two jumpers indoors.',
    clip2Line:
      'Our elderly heroes deserve warm homes, not frightening letters every winter morning.',
    yesNoQuestion: 'Should winter bills be frozen for pensioners?',
    topic: 'Electricity rising 26 percent in January hurting elderly households',
    job: 'retired shipyard fitter',
    flagLabel: 'UK',
  }),
  makeExamplePack({
    id: 'ex-3-look-after-own',
    title: 'LOOK AFTER YOUR OWN FIRST!',
    createdAt: '2026-12-18T11:15:00.000Z',
    category: 'Cost of Living',
    audience: 'uk-60',
    countryFlag: 'uk',
    emotion: 'angry',
    line1: 'LOOK AFTER',
    line2: 'YOUR OWN FIRST!',
    characterSummary: '61-year-old bald man wearing glasses and a dark grey zip jacket',
    characterShort: '61-year-old bald man with glasses',
    pronoun: 'him',
    city: 'Hull supermarket entrance',
    locationText: 'outside a supermarket entrance in Hull holding a plain carrier bag',
    backgroundDetail:
      'wet car park pavement, blurred supermarket storefront with unreadable signage, blurred trolleys and shoppers',
    accent: 'down-to-earth Yorkshire British',
    pose: 'pointing at camera, direct firm look',
    question: 'How is the weekly shop feeling?',
    clip1Answer:
      'Nearly seventy quid for two plain bags. My old job never prepared me for prices jumping every Tuesday.',
    clip2Line:
      'Start helping struggling families and elderly folks right here before spending money everywhere else.',
    yesNoQuestion: 'Should we look after our own first?',
    topic: 'Rising weekly supermarket shop and putting local families first',
    job: 'retired warehouse driver',
    flagLabel: 'UK',
  }),
  makeExamplePack({
    id: 'ex-4-food-label',
    title: "WHY ISN'T THIS LABELLED CLEARLY?!",
    createdAt: '2026-12-17T16:40:00.000Z',
    category: 'Halal/Food Labels',
    audience: 'uk-general',
    countryFlag: 'uk',
    emotion: 'frustrated',
    line1: 'WHY IS THIS',
    line2: 'NOT LABELLED?!',
    characterSummary: '34-year-old woman wearing a black hijab and olive everyday jacket',
    characterShort: '34-year-old woman in olive jacket',
    pronoun: 'her',
    city: 'Bradford high street',
    locationText: 'outside a local cafe doorway in Bradford holding a plain burger box',
    backgroundDetail:
      'wet British pavement, cafe window with unreadable text, red bus blurred far down the road, blurred pedestrians',
    accent: 'clear natural British',
    pose: 'pointing at camera, eyebrows raised firmly',
    question: 'What happened with your burger order?',
    clip1Answer:
      'Nothing on the menu says clearly if the meat is halal. I asked twice and nobody could tell me.',
    clip2Line:
      'Every customer deserves honest, big-print food labels so families can order with peace of mind.',
    yesNoQuestion: 'Should every cafe label halal meat clearly?',
    topic: 'Clear halal labelling on cafe menus and packaged burgers',
    job: 'community care worker',
    flagLabel: 'UK',
  }),
  makeExamplePack({
    id: 'ex-5-poland-safety',
    title: 'ALONE IN POLAND AT 1 AM!',
    createdAt: '2026-12-16T22:10:00.000Z',
    category: 'Safety',
    audience: 'uk-general',
    countryFlag: 'pl',
    emotion: 'proud',
    line1: 'ALONE AT',
    line2: '1 AM HERE!',
    characterSummary: '26-year-old English woman wearing a dark wool coat and knit scarf',
    characterShort: '26-year-old English woman',
    pronoun: 'her',
    city: 'Krakow old town',
    locationText: 'on a lit cobblestone street in a historic Polish old town square at night',
    backgroundDetail:
      'warm street lamps reflecting on damp cobblestones, blurred historic arches, calm empty night square, no readable signs',
    accent: 'friendly clear Southern English',
    pose: 'proud confident expression pointing at camera',
    question: 'Do you feel safe walking here late?',
    clip1Answer:
      'It is one in the morning and I feel completely calm walking back alone. Clean streets, quiet people, zero trouble.',
    clip2Line:
      'Why cannot every town back home feel this peaceful after dark for women and older folks?',
    yesNoQuestion: 'Should UK towns feel this safe at night?',
    topic: 'Safety walking alone at 1 AM in Polish old town versus UK nights',
    job: 'travel nurse',
    flagLabel: 'UK / Poland',
  }),
  makeExamplePack({
    id: 'ex-6-everything-free',
    title: 'EVERYTHING IS FREE?!',
    createdAt: '2026-12-15T12:20:00.000Z',
    category: 'Elderly Respect',
    audience: 'uk-60',
    countryFlag: 'uk',
    emotion: 'angry',
    line1: 'EVERYTHING',
    line2: 'IS FREE?!',
    characterSummary:
      '82-year-old woman in a purple cardigan standing beside a quiet 30s man in a dark hoodie slightly blurred behind',
    characterShort: '82-year-old woman in purple cardigan',
    pronoun: 'her',
    city: 'Blackpool town square',
    locationText: 'on a windy town square pavement in Blackpool',
    backgroundDetail:
      'wet British pavement, blurred shops with unreadable signs, red double-decker bus passing behind, overcast sky',
    accent: 'honest Lancashire British',
    pose: 'mid-shout, pointing directly at camera',
    question: 'What did you just hear him say?',
    clip1Answer:
      'He told me everything gets paid for while I paid in fifty years at my old job and count every penny.',
    clip2Line:
      'Fairness matters. People who worked their whole lives should never be left struggling at eighty-two.',
    yesNoQuestion: 'Should hard work always come before handouts?',
    topic: '82yo woman reacting to benefits conversation on fairness',
    job: 'retired factory clerk',
    flagLabel: 'UK',
  }),
];
