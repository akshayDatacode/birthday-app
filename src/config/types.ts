// Types for birthdayConfig.ts. You never need to edit this file to personalise the app.
import type { ImageSourcePropType } from 'react-native';

/** A local image: require('../../assets/images/...'), or null to show a pretty emoji placeholder. */
export type Img = ImageSourcePropType | null;
/** A local audio file: require('../../assets/audio/...'), or null if not recorded yet. */
export type Audio = number | null;

export type QuizQuestion = {
  q: string;
  options: string[];
  /** index of the correct option */
  answer: number;
  /** optional line shown after answering */
  reveal?: string;
};
export type Quiz = {
  title: string;
  intro: string;
  questions: QuizQuestion[];
  /** shown at the end. Highest `min` that the score reaches wins. */
  results: { min: number; text: string }[];
};

export type SurpriseRef =
  | { type: 'note'; title: string; text: string }
  | { type: 'letter'; id: string }
  | { type: 'photo'; id: string };

export type GameId =
  | 'catch-hearts'
  | 'emoji-decoder'
  | 'relationship-court'
  | 'memory-puzzle'
  | 'scratch-card'
  | 'love-wheel'
  | 'secret-code'
  | 'this-or-that';

export type QuizId = 'guessMyAnswer' | 'relationshipQuiz' | 'ourStoryQuiz' | 'futureDreamsQuiz';

export type MissionActivity =
  | { kind: 'game'; game: GameId }
  | { kind: 'quiz'; quiz: QuizId }
  | { kind: 'riddle' }
  | { kind: 'hiddenHearts' }
  | { kind: 'sealedLetter'; letterId: string }
  | { kind: 'reasons'; count: number }
  | { kind: 'secretHeart' }
  | { kind: 'museum' }
  | { kind: 'timeline' }
  | { kind: 'favouriteMemory' }
  | { kind: 'hiddenPhoto'; photoId: string }
  | { kind: 'dreamDate' }
  | { kind: 'bucketPick' }
  | { kind: 'adventureWheel' }
  | { kind: 'goldenScratch' }
  | { kind: 'finale' };

export type MissionCategory = 'fun' | 'love' | 'memory' | 'future';

export type Mission = {
  id: number;
  category: MissionCategory;
  emoji: string;
  title: string;
  description: string;
  xp: number;
  coins: number;
  activity: MissionActivity;
  surprise: SurpriseRef;
};

export type SecretLetter = { title: string; body: string; photo?: Img };
export type SecretPhoto = { photo: Img; emoji: string; caption: string; note: string };

export type Exhibit = { photo: Img; emoji: string; title: string; date: string; description: string; note: string };
export type MuseumRoom = { id: string; emoji: string; title: string; tagline: string; colors: [string, string]; exhibits: Exhibit[] };

export type HappinessType = 'compliment' | 'joke' | 'love' | 'memory' | 'question' | 'hug';
export type HappinessItem = { type: HappinessType; text: string };

export type VoiceCategory = 'morning' | 'missing' | 'smile' | 'love' | 'hug' | 'night' | 'birthday';
export type VoiceNote = { id: string; category: VoiceCategory; title: string; file: Audio; note: string };

export type GiftId = 'pink-heart' | 'love-letter' | 'memory-box' | 'mystery-box' | 'birthday-crown' | 'golden-ticket';
export type Gift = { id: GiftId; emoji: string; name: string; price: number; rewardLabel: string; description: string };

export type AchievementId =
  | 'first-mission'
  | 'heart-collector'
  | 'memory-explorer'
  | 'love-quiz-champion'
  | 'happiness-queen'
  | 'secret-finder'
  | 'birthday-superstar'
  | 'mission-23';
export type Achievement = { id: AchievementId; emoji: string; title: string; description: string };

export type ScheduleItem = { time: string; title: string; emoji: string; description: string; route: string };

/** What she uses in WhatsApp to do it ('none' = nothing to send). */
export type ChallengeTool = 'camera' | 'voice' | 'text' | 'none';
export type ChallengeCategory =
  | 'Photography' | 'Voice' | 'Funny' | 'Emotional' | 'Creative'
  | 'Music' | 'Mystery' | 'Couple' | 'Memory' | 'Self-care';
export type Challenge = {
  /** stable id: never rename or reuse it once shipped (history points at it) */
  id: string;
  title: string;
  emoji: string;
  description: string;
  category: ChallengeCategory;
  doWith: ChallengeTool;
  xpReward: number;
  difficulty: 'easy' | 'medium' | 'special';
  active: boolean;
  hint?: string;
  successMessage?: string;
  tags?: string[];
};
export type ShareTheme = 'love' | 'fun' | 'mystery';
