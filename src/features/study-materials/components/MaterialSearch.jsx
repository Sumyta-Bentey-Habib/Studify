import React from "react";
import { Search, X } from "lucide-react";

const MaterialSearch = ({ value, onChange, placeholder = "Search study materials..." }) => {
  return (
    <div className="sm-search-wrap">
      <Search size={16} className="sm-search-icon" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search study materials by title, subject, or description"
        className="sm-search-input"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="sm-search-clear"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default MaterialSearch;
