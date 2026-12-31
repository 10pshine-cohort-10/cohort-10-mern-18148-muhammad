/** "Ali Raza Khan" -> "AK", "ali" -> "A". */
export const getInitials = (name = ''): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return picked.map((word) => Array.from(word)[0].toUpperCase()).join('');
};
