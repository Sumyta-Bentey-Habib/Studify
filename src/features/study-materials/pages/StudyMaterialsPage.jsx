import React, { useEffect } from "react";
import { Lock, Unlock } from "lucide-react";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import Container from "../../../components/common/Container";
import LoadingState from "../../../components/common/LoadingState";
import ErrorState from "../../../components/common/ErrorState";
import MaterialSearch from "../components/MaterialSearch";
import MaterialFilters from "../components/MaterialFilters";
import MaterialGrid from "../components/MaterialGrid";
import MaterialEmptyState from "../components/MaterialEmptyState";
import { useStudyMaterials } from "../hooks/useStudyMaterials";
import "../styles/study-materials.css";

const StudyMaterialsPage = () => {
  const { user } = useAuth();
  const {
    materials,
    filteredMaterials,
    subjects,
    selectedSubject,
    setSelectedSubject,
    searchQuery,
    setSearchQuery,
    resetFilters,
    loading,
    error,
    refetch,
  } = useStudyMaterials();

  useEffect(() => {
    document.title = "Study Materials | Studify";
  }, []);

  const isAuthenticated = Boolean(user);

  return (
    <section className="sm-page" aria-labelledby="study-materials-heading">
      <Container>
        <header className="sm-header">
          <div>
            <p className="sm-eyebrow">Resource Catalog</p>
            <h1 id="study-materials-heading" className="sm-title">
              Study Materials
            </h1>
            <p className="sm-subtitle">
              Browse curated guides, visual references, and mentor-shared study packs across subjects. Sign in to view full resources and save materials to your library.
            </p>
          </div>

          <div className="sm-access-note" role="status">
            {isAuthenticated ? (
              <>
                <Unlock size={14} aria-hidden="true" />
                <span>Signed in — full access ready</span>
              </>
            ) : (
              <>
                <Lock size={14} aria-hidden="true" />
                <span>Public previews · Sign in to open</span>
              </>
            )}
          </div>
        </header>

        <div className="sm-toolbar">
          <MaterialSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by subject, title, or topic..."
          />
          <MaterialFilters
            subjects={subjects}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
          />
        </div>

        {loading ? (
          <LoadingState count={6} label="Loading study materials catalog..." />
        ) : error ? (
          <ErrorState
            title="Could not load study materials"
            description={error}
            onRetry={refetch}
          />
        ) : filteredMaterials.length === 0 ? (
          <MaterialEmptyState
            hasAnyMaterials={materials.length > 0}
            onResetFilters={resetFilters}
          />
        ) : (
          <>
            <div className="sm-results-bar">
              <span>
                Showing <strong>{filteredMaterials.length}</strong> of{" "}
                <strong>{materials.length}</strong> study{" "}
                {materials.length === 1 ? "material" : "materials"}
                {selectedSubject !== "All" ? ` in ${selectedSubject}` : ""}
              </span>
              {(searchQuery || selectedSubject !== "All") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="sm-filter-chip"
                >
                  Clear filters
                </button>
              )}
            </div>

            <MaterialGrid
              materials={filteredMaterials}
              isAuthenticated={isAuthenticated}
            />
          </>
        )}
      </Container>
    </section>
  );
};

export default StudyMaterialsPage;
