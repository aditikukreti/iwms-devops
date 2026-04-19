import React from 'react';
import { Search } from 'lucide-react';
import './SearchBar.css';

export const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => {
  return (
    <div className="search-bar-wrapper glass-panel">
      <Search className="search-icon" size={18} />
      <input 
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};
