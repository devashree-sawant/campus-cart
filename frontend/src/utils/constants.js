export const CATEGORIES = [
  'Books and Study Materials',
  'Electronics',
  'Calculators',
  'Stationery',
  'College Accessories',
  'Hostel Essentials',
  'Sports Equipment',
  'Other',
];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

export const FALLBACK_PRODUCT_IMAGE = '/images/fallback.jpg';

export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Recently';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function extractErrorMessage(error, fallback = 'Something went wrong.') {
  if (error?.response?.data?.details?.length) {
    return error.response.data.details.join(' ');
  }
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}
