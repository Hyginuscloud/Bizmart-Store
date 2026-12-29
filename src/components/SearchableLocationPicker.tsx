import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Search, X, Check, ChevronDown } from 'lucide-react';
import { NIGERIAN_STATES_AND_CAPITALS } from '../data/nigerianStates';

interface SearchableLocationPickerProps {
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  placeholder?: string;
  className?: string;
  variant?: 'dark' | 'light';
}

export const SearchableLocationPicker: React.FC<SearchableLocationPickerProps> = ({
  selectedLocation,
  onSelectLocation,
  placeholder = 'Search 36 States & Capitals...',
  className = '',
  variant = 'dark'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filtered = NIGERIAN_STATES_AND_CAPITALS.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const matchState = item.state.toLowerCase().includes(q);
    const matchCap = item.capital.toLowerCase().includes(q);
    const matchCities = item.popularCities?.some(c => c.toLowerCase().includes(q));
    return matchState || matchCap || matchCities;
  });

  const triggerClasses =
    variant === 'light'
      ? 'w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs focus:outline-none focus:border-orange-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition text-left'
      : 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 dark:bg-slate-800 border border-white/20 dark:border-slate-700 text-white dark:text-slate-100 text-xs focus:outline-none focus:border-orange-500 hover:bg-white/15 transition text-left';

  const clearBtnClasses =
    variant === 'light'
      ? 'p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white'
      : 'p-0.5 rounded hover:bg-white/20 text-slate-300 hover:text-white';

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={triggerClasses}
      >
        <div className="flex items-center gap-2 truncate">
          <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="truncate">
            {selectedLocation && selectedLocation !== 'All' 
              ? `Location: ${selectedLocation}` 
              : 'All 36 States & Capitals (Nationwide)'}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-1">
          {selectedLocation && selectedLocation !== 'All' && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onSelectLocation('All');
                setQuery('');
              }}
              className={clearBtnClasses}
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>
      </button>

      {/* Dropdown Menu with Live Search */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-72 flex flex-col text-xs animate-fade-in">
          {/* Search Header */}
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 sticky top-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-xs focus:outline-none focus:border-orange-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Location List */}
          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-1">
            <button
              type="button"
              onClick={() => {
                onSelectLocation('All');
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition ${
                selectedLocation === 'All'
                  ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>All Nigeria (Nationwide Coverage)</span>
              </div>
              {selectedLocation === 'All' && <Check className="w-3.5 h-3.5 text-orange-500" />}
            </button>

            {filtered.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-[11px]">
                No state or capital found matching "{query}"
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = selectedLocation === item.state || selectedLocation === item.capital;
                return (
                  <button
                    key={item.state}
                    type="button"
                    onClick={() => {
                      onSelectLocation(item.state);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span>{item.state} State</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          Cap: {item.capital}
                        </span>
                      </div>
                      {item.popularCities && (
                        <p className="text-[10px] text-slate-400 truncate max-w-xs mt-0.5">
                          {item.popularCities.join(', ')}
                        </p>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
