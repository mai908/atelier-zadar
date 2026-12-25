export type MediaKind = "image" | "video";
export type MediaStage =
  | "unclassified"
  | "before"
  | "preparation"
  | "workshop"
  | "assembly"
  | "installation"
  | "technical-detail"
  | "finishing"
  | "after";
export type ProjectCategory = "brand" | "workshop" | "project";
export type FilmStyle = "luxury" | "artisan" | "transformation" | "editorial";

export type MediaAsset = {
  id: string;
  path: string;
  name: string;
  kind: MediaKind;
  extension: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  qualityScore: number | null;
  exactHash: string;
  visualHash: string | null;
  similarTo: string[];
  duplicateOf: string | null;
  renderable: boolean;
  representative: boolean;
  issue: string | null;
  sourceFolder: string;
  captureDate: string | null;
  projectId: string;
  stage: MediaStage;
  comparisonAssetId: string | null;
};

export type MediaProject = {
  id: string;
  name: string;
  category: ProjectCategory;
  assetIds: string[];
  mediaCount: number;
  renderableCount: number;
  source: "brand-curation" | "visual-candidates" | "source-folder" | "capture-date" | "manual";
  confidence: "high" | "medium" | "low";
  needsReview: boolean;
  recommendedStyle: FilmStyle;
  style: FilmStyle;
  description: string;
  approved: boolean;
};

export type MediaManifest = {
  generatedAt: string;
  logoPath: string | null;
  summary: {
    filesScanned: number;
    imageCount: number;
    videoCount: number;
    renderableCount: number;
    unsupportedCount: number;
    duplicateCount: number;
    similarCount: number;
    representativeCount: number;
    excludedLogoCount: number;
    excludedFrameworkCount: number;
  };
  excludedFiles: { path: string; reason: string }[];
  assets: MediaAsset[];
  projects: MediaProject[];
};

export type FilmDuration = 30 | 45 | 60;
export type FilmDurationSetting = FilmDuration | "auto" | "custom";
export type FilmFormat = "landscape" | "portrait";
export type FilmMedia = Pick<MediaAsset, "path" | "kind" | "stage" | "captureDate"> & {
  comparePath?: string;
};

