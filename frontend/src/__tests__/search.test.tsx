import { act, fireEvent, render, screen } from '@testing-library/react';
import Highlight from '../components/notes/Highlight.tsx';
import SearchBar from '../components/notes/SearchBar.tsx';
import { readFilters, toApiQuery, toSearchParams } from '../utils/noteFilters.ts';

describe('SearchBar', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('searches once, 300 ms after typing stops', () => {
    jest.useFakeTimers();
    const onSearch = jest.fn();
    render(<SearchBar value="" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox', { name: 'Search notes' });

    fireEvent.change(input, { target: { value: 'meet' } });
    act(() => jest.advanceTimersByTime(200));
    fireEvent.change(input, { target: { value: 'meeting ' } });
    act(() => jest.advanceTimersByTime(299));
    expect(onSearch).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('meeting');
  });
});

describe('note filters', () => {
  it('survive a round trip through the URL and ignore bad values', () => {
    const params = new URLSearchParams('q=plan&sort=title&order=asc&from=2026-12-01&to=oops');
    const filters = readFilters(params);

    expect(filters).toEqual({
      search: 'plan',
      sort: 'title',
      order: 'asc',
      from: '2026-12-01',
      to: '',
    });
    expect(toSearchParams(filters, 2)).toEqual({
      q: 'plan',
      sort: 'title',
      order: 'asc',
      from: '2026-12-01',
      page: '2',
    });
    expect(toApiQuery(filters, 1)).toMatchObject({ page: 1, search: 'plan', sort: 'title' });
  });
});

describe('Highlight', () => {
  it('marks matches without treating the query as a pattern', () => {
    const { container } = render(<Highlight text="a+b and A+B" query="a+b" />);
    expect(container.querySelectorAll('mark')).toHaveLength(2);
  });
});
