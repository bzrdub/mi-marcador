import {
  Spade, Club, Diamond, Heart, Dices, Crown, Trophy, Layers, Puzzle, Castle, Hexagon, Gamepad2,
  Star, Flame, Target, Swords, Sparkles, Shapes, Grid3x3, Zap, Gem, Rocket, Ghost, Brain, Music, Beer,
} from 'lucide-react'

export const GAME_ICONS = {
  Spade, Club, Diamond, Heart, Dices, Crown, Trophy, Layers, Puzzle, Castle, Hexagon, Gamepad2,
  Star, Flame, Target, Swords, Sparkles, Shapes, Grid3x3, Zap, Gem, Rocket, Ghost, Brain, Music, Beer,
}

export function GameIcon({ name, ...props }) {
  const Icon = GAME_ICONS[name] ?? Gamepad2
  return <Icon {...props} />
}
