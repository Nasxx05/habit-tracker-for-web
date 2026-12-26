import {
  Droplets,
  BookOpen,
  Footprints,
  Dumbbell,
  Flower2,
  Moon,
  Leaf,
  PenLine,
} from 'lucide-react';
import type { HabitIconId } from '../types/verdant';

interface HabitIconProps {
  id: HabitIconId;
  size?: number;
  className?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

export default function HabitIcon({
  id,
  size = 18,
  className = '',
  strokeWidth = 2,
  style,
}: HabitIconProps) {
  const props = { size, className, strokeWidth, style };
  switch (id) {
    case 'water':
      return <Droplets {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'jog':
      return <Footprints {...props} />;
    case 'dumbbell':
      return <Dumbbell {...props} />;
    case 'meditate':
      return <Flower2 {...props} />;
    case 'sleep':
      return <Moon {...props} />;
    case 'nutrition':
      return <Leaf {...props} />;
    case 'journal':
      return <PenLine {...props} />;
    default:
      return <Leaf {...props} />;
  }
}
