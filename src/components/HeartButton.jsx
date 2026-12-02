import { useState } from 'react';
import { spawnHeartSparkles } from '../animations';

export default function HeartButton({
  isWishlisted,
  onToggle,
  className = '',
  iconSizeClass = 'text-[16px]',
  ariaLabel,
}) {
  const [heartAnim, setHeartAnim] = useState('');

  const handleClick = (e) => {
    e.stopPropagation();
    const nextLiked = !isWishlisted;
    if (nextLiked) {
      setHeartAnim('anim-heart-pop');
      spawnHeartSparkles(e.currentTarget);
    } else {
      setHeartAnim('anim-heart-unpop');
    }
    onToggle();
    setTimeout(() => setHeartAnim(''), 380);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel || (isWishlisted ? 'Remove from wishlist' : 'Save to wishlist')}
      aria-pressed={isWishlisted}
      className={`${className} ${isWishlisted ? 'text-accent' : 'text-ink'} ${heartAnim}`}
    >
      <span
        className={`material-symbols-outlined ${iconSizeClass} transition-all duration-200`}
        style={{
          fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0",
        }}
        aria-hidden="true"
      >
        favorite
      </span>
    </button>
  );
}
