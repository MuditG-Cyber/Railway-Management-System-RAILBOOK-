import { useState } from 'react';
import { FaStar } from 'react-icons/fa';

export default function StarRating({ rating = 0, onRate, size = 24, readonly = false }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onRate && onRate(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          style={{
            background: 'none', border: 'none', cursor: readonly ? 'default' : 'pointer',
            transition: 'transform 0.2s ease',
            transform: hover === star ? 'scale(1.2)' : 'scale(1)',
          }}
        >
          <FaStar
            size={size}
            color={(hover || rating) >= star ? '#f59e0b' : '#d1d5db'}
            style={{ transition: 'color 0.2s ease' }}
          />
        </button>
      ))}
    </div>
  );
}
