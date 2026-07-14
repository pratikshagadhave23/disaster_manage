import React, { useState } from 'react';
import { Search, Loader2, X } from 'lucide-react';
import { geocodeCity } from '../../utils/api';
import { useLocationStore } from '../../stores/locationStore';
import toast from 'react-hot-toast';

export const CitySearchInput: React.FC = () => {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [focused, setFocused] = useState(false);
  const { setLocation, setCity, setIsManual } = useLocationStore();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await geocodeCity(query.trim());
      setIsManual(true);
      setLocation(res.lat, res.lng);
      setCity(res.display_name || query.trim());
      toast.success(`Location set to ${res.display_name || query}`);
    } catch {
      toast.error('City not found. Try another name.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div style={{
      display: 'flex', gap: 6,
      background: focused ? 'rgba(15, 23, 42, 0.6)' : 'rgba(15, 23, 42, 0.35)',
      backdropFilter: 'blur(12px)',
      borderTop: `1px solid ${focused ? 'rgba(59,130,246,0.3)' : 'rgba(148,163,184,0.06)'}`,
      borderRight: `1px solid ${focused ? 'rgba(59,130,246,0.3)' : 'rgba(148,163,184,0.06)'}`,
      borderBottom: `1px solid ${focused ? 'rgba(59,130,246,0.3)' : 'rgba(148,163,184,0.06)'}`,
      borderLeft: `1px solid ${focused ? 'rgba(59,130,246,0.3)' : 'rgba(148,163,184,0.06)'}`,
      borderRadius: 12,
      padding: 4,
      transition: 'var(--transition-hover)',
      boxShadow: focused ? '0 0 20px rgba(59,130,246,0.08)' : 'none',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, flex: 1, padding: '0 12px',
      }}>
        <Search size={14} color={focused ? 'var(--color-primary)' : 'var(--color-text-tertiary)'} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search city…"
          style={{
            flex: 1, background: 'transparent',
            borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none',
            color: 'var(--color-text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: 13, outline: 'none',
          }}
        />
        {query && (
          <X size={14} color="var(--color-text-tertiary)" style={{ cursor: 'pointer' }}
            onClick={() => {
              setQuery('');
              setIsManual(false);
            }} />
        )}
      </div>
      <button onClick={handleSearch} disabled={searching} style={{
        display: 'flex', alignItems: 'center', gap: 5,
        background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.15))',
        borderTop: '1px solid rgba(59,130,246,0.2)',
        borderRight: '1px solid rgba(59,130,246,0.2)',
        borderBottom: '1px solid rgba(59,130,246,0.2)',
        borderLeft: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 8, padding: '8px 16px',
        color: 'var(--color-primary)', fontSize: 12, fontWeight: 600,
        cursor: searching ? 'wait' : 'pointer',
        transition: 'var(--transition-hover)',
      }}>
        {searching
          ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
          : <Search size={13} />
        }
        Go
      </button>
    </div>
  );
};
