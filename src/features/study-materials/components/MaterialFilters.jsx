import React from "react";

const MaterialFilters = ({ subjects, selectedSubject, onSelectSubject }) => {
  if (!Array.isArray(subjects) || subjects.length <= 1) {
    return null;
  }

  return (
    <div className="sm-filters" role="group" aria-label="Filter materials by subject">
      {subjects.map((subject) => {
        const isActive = selectedSubject === subject;
        return (
          <button
            key={subject}
            type="button"
            onClick={() => onSelectSubject(subject)}
            aria-pressed={isActive}
            className={`sm-filter-chip ${isActive ? "sm-filter-chip--active" : ""}`}
          >
            {subject}
          </button>
        );
      })}
    </div>
  );
};

export default MaterialFilters;
