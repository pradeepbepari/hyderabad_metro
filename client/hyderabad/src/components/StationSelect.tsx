// Station Select Component

import { useState, useRef, useEffect } from 'react';
import type { Station } from '../types/api';

interface StationSelectProps {
  stations: Station[];
  value: string;
  onChange: (stationId: string) => void;
  placeholder?: string;
  label?: string;
}

const StationSelect = ({ stations, value, onChange, placeholder = 'Select station', label }: StationSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedStation = stations.find((s) => s.id === value);

  const filteredStations = search
    ? stations.filter((s) =>
        s.name.toLowerCase().includes(search.toLowerCase())
      )
    : stations;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 text-left bg-white border border-gray-300 rounded-lg shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
      >
        <span className={selectedStation ? 'text-gray-900' : 'text-gray-400'}>
          {selectedStation ? selectedStation.name : placeholder}
        </span>
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stations..."
              className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              autoFocus
            />
          </div>
          <ul className="max-h-48 overflow-y-auto">
            {filteredStations.length === 0 ? (
              <li className="px-4 py-3 text-gray-500 text-sm">No stations found</li>
            ) : (
              filteredStations.map((station) => (
                <li key={station.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(station.id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors duration-150 ${
                      value === station.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <span className="font-medium">{station.name}</span>
                    {station.line && (
                      <span className="ml-2 text-xs text-gray-400">({station.line})</span>
                    )}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StationSelect;