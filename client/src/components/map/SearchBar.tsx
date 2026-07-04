import { useState } from 'react';
import { Search } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useQuery } from '@tanstack/react-query';
import { useMapStore } from '../../store/mapStore.js';
import axios from 'axios';

interface PhotonResult {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const flyTo = useMapStore((s) => s.flyTo);

  const { data: results = [] } = useQuery<PhotonResult[]>({
    queryKey: ['photon', debouncedQuery],
    queryFn: async () => {
      if (debouncedQuery.length < 2) return [];
      const { data } = await axios.get<{ data: PhotonResult[] }>('/api/places/search', {
        params: { q: debouncedQuery },
      });
      return data.data;
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 60000,
  });

  const select = (r: PhotonResult) => {
    setQuery(r.displayName);
    setOpen(false);
    flyTo?.(r.lat, r.lng, 12);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-white rounded-lg shadow-md px-3 py-2 border border-border">
        <Search className="w-4 h-4 text-muted-foreground shrink-0" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder="Search destinations in India..."
          className="outline-none text-sm w-64 bg-transparent"
        />
      </div>

      {open && results.length > 0 && (
        <ul className="absolute top-full mt-1 w-full bg-white border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          {results.map((r, i) => (
            <li
              key={i}
              onMouseDown={() => select(r)}
              className="px-4 py-2 text-sm cursor-pointer hover:bg-accent transition-colors"
            >
              <div className="font-medium">{r.name}</div>
              <div className="text-muted-foreground text-xs truncate">{r.displayName}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
