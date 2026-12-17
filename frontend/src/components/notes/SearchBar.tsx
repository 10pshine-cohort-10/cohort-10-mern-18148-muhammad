import { useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.ts';

interface SearchBarProps {
  value: string;
  onSearch: (search: string) => void;
}

export default function SearchBar({ value, onSearch }: SearchBarProps) {
  const [text, setText] = useState(value);
  const [previous, setPrevious] = useState(value);
  const search = useDebounce<string>((next) => onSearch(next.trim()));

  // The URL changed from outside (Back button, "Clear" chip): show the new value.
  if (value !== previous) {
    setPrevious(value);
    if (value !== text.trim()) setText(value);
  }

  return (
    <input
      type="search"
      aria-label="Search notes"
      placeholder="Search notes…"
      maxLength={100}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        search(event.target.value);
      }}
      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base focus:outline-2 focus:outline-brand-600"
    />
  );
}
