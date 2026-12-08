import { Timestamp, type DocumentData } from 'firebase/firestore';
import {
  CATEGORIES,
  DEPARTMENTS,
  ISSUE_STATUSES,
  URGENCY_LEVELS,
  type CampusIssue,
  type DepartmentConfig,
  type DepartmentName,
  type IssueCategory,
  type IssueHistoryEntry,
  type IssueStatus,
  type OperationalNotification,
  type UrgencyLevel,
} from '../types/campus';

function coerceEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/**
 * Normalizes Firestore Timestamp, Date, or ISO string fields into ISO-8601 strings.
 */
export function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val instanceof Date) {
    return Number.isFinite(val.getTime()) ? val.toISOString() : new Date().toISOString();
  }
  if (
    typeof val === 'object' &&
    val !== null &&
    'toDate' in val &&
    typeof (val as { toDate?: unknown }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export function mapIssueDoc(data: DocumentData): CampusIssue {
  const category = coerceEnum<IssueCategory>(data.category, CATEGORIES, 'Other');
  const reportedCategory = coerceEnum<IssueCategory>(
    data.reportedCategory,
    CATEGORIES,
    category
  );
  const urgency = coerceEnum<UrgencyLevel>(data.urgency, URGENCY_LEVELS, 'Medium');
  const priority = coerceEnum<UrgencyLevel>(data.priority, URGENCY_LEVELS, urgency);
  const status = coerceEnum<IssueStatus>(data.status, ISSUE_STATUSES, 'Submitted');
  const assignedDepartment = coerceEnum<DepartmentName>(
    data.assignedDepartment,
    DEPARTMENTS,
    'Administration'
  );
  const recommendedDepartment = coerceEnum<DepartmentName>(
    data.recommendedDepartment,
    DEPARTMENTS,
    assignedDepartment
  );

  return {
    id: String(data.id ?? ''),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    location: String(data.location ?? ''),
    category,
    reportedCategory,
    urgency,
    affectedScope: data.affectedScope ?? 'Classroom / Lab',
    priority,
    priorityScore: Number(data.priorityScore ?? 0),
    priorityRationale: String(data.priorityRationale ?? ''),
    status,
    assignedDepartment,
    recommendedDepartment,
    aiSummary: String(data.aiSummary ?? ''),
    aiRecommendation: String(data.aiRecommendation ?? ''),
    analysisSource: data.analysisSource === 'gemini' ? 'gemini' : 'fallback',
    duplicateCandidates: Array.isArray(data.duplicateCandidates)
      ? data.duplicateCandidates
      : [],
    duplicateReviewStatus: data.duplicateReviewStatus ?? 'none',
    linkedDuplicateId: data.linkedDuplicateId ? String(data.linkedDuplicateId) : undefined,
    resolutionNotes: String(data.resolutionNotes ?? ''),
    attachmentName: data.attachmentName ? String(data.attachmentName) : undefined,
    attachmentMimeType: data.attachmentMimeType ? String(data.attachmentMimeType) : undefined,
    dataOrigin: data.dataOrigin === 'sample' ? 'sample' : 'user',
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    resolvedAt: data.resolvedAt ? timestampToIso(data.resolvedAt) : undefined,
  };
}

export function mapDepartmentDoc(data: DocumentData): DepartmentConfig {
  return {
    id: String(data.id ?? ''),
    name: coerceEnum<DepartmentName>(data.name, DEPARTMENTS, 'Administration'),
    leadTitle: String(data.leadTitle ?? 'Department Duty Lead'),
    slaHours: Number(data.slaHours ?? 12),
    coverageAreas: Array.isArray(data.coverageAreas)
      ? data.coverageAreas.filter((item): item is string => typeof item === 'string')
      : [],
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function mapHistoryDoc(data: DocumentData): IssueHistoryEntry {
  return {
    id: String(data.id ?? ''),
    issueId: String(data.issueId ?? ''),
    action: String(data.action ?? ''),
    fromStatus: data.fromStatus ? String(data.fromStatus) : undefined,
    toStatus: data.toStatus ? String(data.toStatus) : undefined,
    department: data.department ? String(data.department) : undefined,
    note: String(data.note ?? ''),
    actorLabel: String(data.actorLabel ?? 'Campus Operations Admin'),
    createdAt: timestampToIso(data.createdAt),
  };
}

export function mapNotificationDoc(data: DocumentData): OperationalNotification {
  const severity: OperationalNotification['severity'] =
    data.severity === 'critical' || data.severity === 'warning' ? data.severity : 'info';

  return {
    id: String(data.id ?? ''),
    issueId: String(data.issueId ?? ''),
    title: String(data.title ?? ''),
    message: String(data.message ?? ''),
    severity,
    department: String(data.department ?? ''),
    read: Boolean(data.read),
    createdAt: timestampToIso(data.createdAt),
  };
}
