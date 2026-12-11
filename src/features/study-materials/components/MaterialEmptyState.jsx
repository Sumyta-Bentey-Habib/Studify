import React from "react";
import { FolderOpen, RotateCcw } from "lucide-react";
import EmptyState from "../../../components/common/EmptyState";
import Button from "../../../components/common/Button";

const MaterialEmptyState = ({ hasAnyMaterials, onResetFilters }) => {
  return (
    <EmptyState
      icon={FolderOpen}
      title={
        hasAnyMaterials
          ? "No matching study materials"
          : "No study materials published yet"
      }
      description={
        hasAnyMaterials
          ? "Try adjusting your search keywords or selecting another subject filter."
          : "Study materials shared by Studify mentors will appear here once published."
      }
      action={
        hasAnyMaterials &&
        onResetFilters && (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset filters
          </Button>
        )
      }
    />
  );
};

export default MaterialEmptyState;
