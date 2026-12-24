import type { Category } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';

const CATEGORY_EMOJI: Record<Category, string> = {
  'android-apps': '📱',
  'android-games': '🎮',
  'pc-software': '💻',
  'pc-games': '🕹️',
  'cybersecurity-tools': '🛡️',
  'networking-tools': '🌐',
  productivity: '⚡',
  education: '🎓',
  entertainment: '🎬',
  'photo-video-editing': '🎨',
  utilities: '🔧',
  'open-source': '📦',
  other: '📁',
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className="badge" style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa' }}>
      <span>{CATEGORY_EMOJI[category]}</span>
      {CATEGORY_LABELS[category]}
    </span>
  );
}
