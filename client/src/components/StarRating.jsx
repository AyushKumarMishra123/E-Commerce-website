import { Star } from 'lucide-react';

export function StarRating({ rating, reviewCount }) {
  return (
    <span className="rating-inline" aria-label={`Rated ${rating} out of 5 from ${reviewCount} reviews`}>
      <Star size={14} fill="#d97706" stroke="#d97706" aria-hidden="true" />
      <span>{Number(rating).toFixed(1)}</span>
      <span aria-hidden="true">({reviewCount})</span>
    </span>
  );
}
