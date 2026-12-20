import type { ComponentType } from 'react';
import type { GameId } from '../config/types';
import type { GameProps } from './shared';
import { CatchHearts } from './catch-hearts/CatchHearts';
import { EmojiDecoder } from './emoji-decoder/EmojiDecoder';
import { RelationshipCourt } from './relationship-court/RelationshipCourt';
import { MemoryPuzzle } from './memory-puzzle/MemoryPuzzle';
import { ScratchCards } from './scratch-card/ScratchCards';
import { LoveWheel } from './love-wheel/LoveWheel';
import { SecretCodeGame } from './secret-code/SecretCodeGame';
import { ThisOrThat } from './this-or-that/ThisOrThat';

export type GameMeta = { id: GameId; emoji: string; title: string; tagline: string; component: ComponentType<GameProps>; colors: [string, string] };

export const GAMES: GameMeta[] = [
  { id: 'catch-hearts', emoji: '💗', title: 'Catch My Love', tagline: 'Catch 15 falling hearts in 30s', component: CatchHearts, colors: ['#FFE4EC', '#F8BBD0'] },
  { id: 'emoji-decoder', emoji: '🧩', title: 'Emoji Love Decoder', tagline: '10 romantic emoji puzzles', component: EmojiDecoder, colors: ['#FFF4D6', '#F6D9A8'] },
  { id: 'relationship-court', emoji: '⚖️', title: 'Relationship Court', tagline: 'Who is more dramatic? Order!', component: RelationshipCourt, colors: ['#EDE3FA', '#D1C4E9'] },
  { id: 'memory-puzzle', emoji: '🃏', title: 'Memory Puzzle', tagline: 'Match pairs, unlock a memory', component: MemoryPuzzle, colors: ['#FFE4EC', '#F7C6D4'] },
  { id: 'scratch-card', emoji: '🎟️', title: 'Scratch & Reveal', tagline: 'Compliments & coupons inside', component: ScratchCards, colors: ['#F3F0F5', '#D9D3DF'] },
  { id: 'love-wheel', emoji: '🎡', title: 'Love Wheel', tagline: 'Spin for a fun challenge', component: LoveWheel, colors: ['#FFF1E6', '#FCE0CF'] },
  { id: 'secret-code', emoji: '🗝️', title: 'Secret Code Unlocker', tagline: 'Crack the 4-digit love vault', component: SecretCodeGame, colors: ['#E8DAF8', '#C9B5EC'] },
  { id: 'this-or-that', emoji: '🤔', title: 'This or That', tagline: 'Do we think alike?', component: ThisOrThat, colors: ['#FFE4EC', '#FBD3E0'] },
];
export const gameById = (id: string) => GAMES.find(g => g.id === id);
