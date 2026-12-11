import test from "node:test";
import assert from "node:assert/strict";
import {
  extractSubjectCategories,
  filterMaterials,
  formatMaterialDate,
  getGoogleDriveResourceMeta,
  isMissingRouteError,
  sanitizeResourceUrl,
  toProtectedMaterialDetail,
  toPublicMaterialMetadata,
} from "./materialHelpers.js";

test("sanitizeResourceUrl allows http/https and rejects unsafe or invalid URLs", () => {
  assert.equal(sanitizeResourceUrl("https://example.com/file.pdf"), "https://example.com/file.pdf");
  assert.equal(sanitizeResourceUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeResourceUrl("not-a-url"), "");
  assert.equal(sanitizeResourceUrl(null), "");
});

test("toPublicMaterialMetadata strips private driveLink and otherLink URLs", () => {
  const raw = {
    _id: "mat-123",
    subjectName: "Web Development",
    imageUrl: "https://i.ibb.co/example/cover.jpg",
    driveLink: "https://drive.google.com/file/d/abc123/view",
    otherLink: "https://example.com/notes",
  };

  const metadata = toPublicMaterialMetadata(raw);
  assert.equal(metadata.id, "mat-123");
  assert.equal(metadata.subject, "Web Development");
  assert.equal(metadata.thumbnailUrl, "https://i.ibb.co/example/cover.jpg");
  assert.equal("driveLink" in metadata, false);
  assert.equal("otherLink" in metadata, false);
  assert.deepEqual(metadata.resourceTags, ["Visual Guide", "Drive Resource", "Reference Link"]);
});

test("toProtectedMaterialDetail preserves authorized links and signed URLs", () => {
  const raw = {
    _id: "mat-456",
    subjectName: "Algorithms",
    imageUrl: "https://i.ibb.co/example/algo.jpg",
    driveLink: "https://drive.google.com/file/d/xyz789/view",
    signedDownloadUrl: "https://storage.example.com/signed/algo.pdf?token=abc",
  };

  const detail = toProtectedMaterialDetail(raw);
  assert.equal(detail.driveLink, "https://drive.google.com/file/d/xyz789/view");
  assert.equal(detail.downloadUrl, "https://storage.example.com/signed/algo.pdf?token=abc");
});

test("getGoogleDriveResourceMeta extracts preview and download URLs and detects localhost", () => {
  const driveInfo = getGoogleDriveResourceMeta("https://drive.google.com/file/d/1AbCdEfG/view?usp=sharing");
  assert.equal(driveInfo.isGoogleDrive, true);
  assert.equal(driveInfo.previewUrl, "https://drive.google.com/file/d/1AbCdEfG/preview");
  assert.equal(driveInfo.downloadUrl, "https://drive.google.com/uc?export=download&id=1AbCdEfG");

  const localInfo = getGoogleDriveResourceMeta("http://localhost:5173/dashboard/mentor/upload-materials");
  assert.equal(localInfo.isLocal, true);
  assert.equal(localInfo.previewUrl, "");
});

test("extractSubjectCategories and filterMaterials filter by subject and query", () => {
  const list = [
    toPublicMaterialMetadata({ _id: "1", subjectName: "Mathematics", description: "Calculus notes" }),
    toPublicMaterialMetadata({ _id: "2", subjectName: "Physics", description: "Optics guide" }),
    toPublicMaterialMetadata({ _id: "3", subjectName: "Mathematics", description: "Linear algebra" }),
  ];

  assert.deepEqual(extractSubjectCategories(list), ["All", "Mathematics", "Physics"]);
  assert.equal(
    filterMaterials(list, { selectedSubject: "Mathematics", searchQuery: "algebra" }).length,
    1
  );
  assert.equal(filterMaterials(list, { selectedSubject: "Physics" }).length, 1);
});

test("formatMaterialDate formats valid dates and ignores invalid ones", () => {
  assert.equal(formatMaterialDate(null), "");
  assert.equal(formatMaterialDate("invalid-date"), "");
  assert.match(formatMaterialDate("2026-12-12T00:00:00Z"), /2026/);
});

test("isMissingRouteError matches unimplemented Express routes but not missing records", () => {
  assert.equal(
    isMissingRouteError({ response: { status: 404, data: "Cannot GET /materials/123" } }),
    true
  );
  assert.equal(
    isMissingRouteError({ response: { status: 404, data: { message: "Route not found" } } }),
    true
  );
  assert.equal(
    isMissingRouteError({ response: { status: 404, data: { message: "Material not found" } } }),
    false
  );
  assert.equal(
    isMissingRouteError({ response: { status: 401, data: { message: "Unauthorized" } } }),
    false
  );
});
