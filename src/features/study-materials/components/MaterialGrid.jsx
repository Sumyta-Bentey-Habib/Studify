import React from "react";
import MaterialCard from "./MaterialCard";

const MaterialGrid = ({ materials, isAuthenticated }) => {
  return (
    <div className="sm-grid">
      {materials.map((material) => (
        <MaterialCard
          key={material.id}
          material={material}
          isAuthenticated={isAuthenticated}
        />
      ))}
    </div>
  );
};

export default MaterialGrid;
