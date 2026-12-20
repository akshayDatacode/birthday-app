import React from 'react';
import type { Mission } from '../../../config/types';
import { GameActivity, QuizActivity, SecretHeartActivity } from './GameActivities';
import { FavouriteMemoryActivity, HiddenHeartsActivity, ReasonsActivity, RiddleActivity, SealedLetterActivity, TimelineActivity } from './LoveActivities';
import { AdventureWheelActivity, BucketPickActivity, DreamDateActivity, FinaleActivity, GoldenScratchActivity, HiddenPhotoActivity, MuseumActivity } from './FutureActivities';

/** Maps a mission's `activity` (from birthdayConfig) to its interactive component. */
export function MissionActivity({ mission, onComplete }: { mission: Mission; onComplete: () => void }) {
  const p = { mission, onComplete };
  const a = mission.activity;
  switch (a.kind) {
    case 'game': return <GameActivity {...p} game={a.game} />;
    case 'quiz': return <QuizActivity {...p} quiz={a.quiz} />;
    case 'riddle': return <RiddleActivity {...p} />;
    case 'hiddenHearts': return <HiddenHeartsActivity {...p} />;
    case 'sealedLetter': return <SealedLetterActivity {...p} />;
    case 'reasons': return <ReasonsActivity {...p} />;
    case 'secretHeart': return <SecretHeartActivity {...p} />;
    case 'museum': return <MuseumActivity {...p} />;
    case 'timeline': return <TimelineActivity {...p} />;
    case 'favouriteMemory': return <FavouriteMemoryActivity {...p} />;
    case 'hiddenPhoto': return <HiddenPhotoActivity {...p} />;
    case 'dreamDate': return <DreamDateActivity {...p} />;
    case 'bucketPick': return <BucketPickActivity {...p} />;
    case 'adventureWheel': return <AdventureWheelActivity {...p} />;
    case 'goldenScratch': return <GoldenScratchActivity {...p} />;
    case 'finale': return <FinaleActivity {...p} />;
  }
}
