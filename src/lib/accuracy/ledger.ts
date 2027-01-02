import type {
  AccuracyMetricsSnapshot,
  PublicLedgerItem,
} from "@/lib/accuracy/compute";

export type LedgerEditionFilter = "ALL" | "IPC-2021" | "UPC-2024" | "UPC-2015";
export type LedgerStatusFilter =
  | "ALL"
  | "licensed"
  | "pending"
  | "revise";

export type LedgerReviewStatus =
  | "licensed"
  | "pending"
  | "revise";

const DOMAIN_LABELS: Record<string, string> = {
  "admin definitions": "Admin & Definitions",
  "fixtures fittings": "Fixtures & Fittings",
  "water heaters": "Water Heaters",
  "water supply distribution": "Water Supply & Distribution",
  "backflow cross connection": "Backflow & Cross-Connection",
  "sanitary drainage dwv": "Sanitary Drainage (DWV)",
  "vents venting": "Vents & Venting",
  "traps interceptors": "Traps & Interceptors",
  "storm drainage": "Storm Drainage",
  "isometric math special": "Isometric, Math & Special Piping",
};

export function formatDomainLabel(raw: string): string {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (DOMAIN_LABELS[key]) return DOMAIN_LABELS[key];
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function splitCodeRef(codeRef: string): {
  editionLabel: string | null;
  domainLabel: string;
  hasDomainSlug: boolean;
} {
  const parts = codeRef.split("·").map((part) => part.trim());
  if (parts.length >= 2) {
    return {
      editionLabel: parts[0] ?? null,
      domainLabel: formatDomainLabel(parts.slice(1).join(" ")),
      hasDomainSlug: true,
    };
  }
  return { editionLabel: null, domainLabel: codeRef, hasDomainSlug: false };
}

export function ledgerDomainLabel(item: {
  codeRef: string;
  topicTitle: string;
}): string {
  const split = splitCodeRef(item.codeRef);
  if (split.hasDomainSlug) return split.domainLabel;
  return formatDomainLabel(item.topicTitle);
}

export function formatLedgerEdition(
  codeFamily: string,
  edition: string
): string {
  if (codeFamily === "UPC" && edition === "2024") {
    return "2025 CPC / 2024 UPC";
  }
  return `${codeFamily} ${edition}`;
}

export function editionFilterKey(item: PublicLedgerItem): string {
  return `${item.codeFamily}-${item.edition}`;
}

export function hasRecordedLicense(item: PublicLedgerItem): boolean {
  return Boolean(item.reviewerLicenseNo && item.reviewerLicenseNo.trim());
}

export function ledgerReviewStatus(item: PublicLedgerItem): LedgerReviewStatus {
  if (item.status === "revise") return "revise";
  if (hasRecordedLicense(item)) return "licensed";
  return "pending";
}

export function ledgerStatusLabel(item: PublicLedgerItem): string {
  const status = ledgerReviewStatus(item);
  if (status === "revise") return "In revision";
  if (status === "licensed") {
    const scored = item.criteria.filter((c) => c.score !== null);
    if (scored.length === item.criteriaTotalCount) {
      return `Licensed · ${item.criteriaPassedCount}/${item.criteriaTotalCount}`;
    }
    return "Licensed · signed";
  }
  return "Pending license sign-off";
}

export interface LedgerSelection {
  items: PublicLedgerItem[];
  publishedCount: number;
  totalCount: number;
  signedCount: number;
  licensedRatePct: number;
  pendingCount: number;
  reviseCount: number;
  editionCounts: Record<string, number>;
}

export function selectLedgerDataset(
  snapshot: AccuracyMetricsSnapshot
): LedgerSelection {
  const items = snapshot.items;
  const published = items.filter((item) => item.status === "published");
  const signedCount = published.filter(hasRecordedLicense).length;
  const publishedCount = published.length;
  const editionCounts: Record<string, number> = {};
  for (const item of items) {
    const key = editionFilterKey(item);
    editionCounts[key] = (editionCounts[key] ?? 0) + 1;
  }

  return {
    items,
    publishedCount,
    totalCount: items.length,
    signedCount,
    licensedRatePct:
      publishedCount > 0 ? Math.round((signedCount / publishedCount) * 100) : 0,
    pendingCount: published.filter((item) => !hasRecordedLicense(item)).length,
    reviseCount: items.filter((item) => item.status === "revise").length,
    editionCounts,
  };
}

export function filterLedgerItems(
  items: PublicLedgerItem[],
  filters: {
    edition: LedgerEditionFilter;
    status: LedgerStatusFilter;
    query: string;
  }
): PublicLedgerItem[] {
  const q = filters.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.edition !== "ALL" && editionFilterKey(item) !== filters.edition) {
      return false;
    }
    if (filters.status !== "ALL" && ledgerReviewStatus(item) !== filters.status) {
      return false;
    }
    if (!q) return true;
    const domain = ledgerDomainLabel(item);
    const haystack =
      `${item.id} ${item.code} ${item.topicTitle} ${item.codeRef} ${domain} ${item.stem} ${item.reviewerLicenseNo ?? ""}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function latestVerifiedAt(
  snapshot: AccuracyMetricsSnapshot
): string | null {
  const dates = snapshot.jurisdictionVerifications
    .map((row) => row.last_verified_at)
    .filter((value): value is string => Boolean(value))
    .sort();
  return dates.at(-1) ?? null;
}
