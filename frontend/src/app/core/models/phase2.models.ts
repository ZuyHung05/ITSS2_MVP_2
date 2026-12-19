export type PlanStatus='DRAFT'|'PENDING_APPROVAL'|'APPROVED'|'REVISION_REQUIRED';
export type WorkStatus='TODO'|'IN_PROGRESS'|'SUBMITTED'|'FIX_REQUIRED'|'UPDATE_REQUIRED'|'DONE';

export interface ModuleDto {
  id:string;title:string;assigneeUserId:string;assigneeName?:string;
}

export interface TaskSummaryDto {
  hasSupportPost?: boolean;
  id:string;title:string;difficulty:'EASY'|'MEDIUM'|'HARD';
  planStatus:PlanStatus;workStatus:WorkStatus;currentDeadlineAt:string;
  assigneeUserId:string;originalAssigneeUserId:string;hasHelp:boolean;version:number;
}

export interface TaskDetailDto extends TaskSummaryDto {
  moduleId:string;moduleTitle:string;description:string;expectedOutput:string;
  startAt:string;deadlineAt:string;originalAssigneeUserId:string;
  pointsPercent:number;recordedPoints?:number|null;reviewComment?:string|null;
  approvedBy?:string|null;reviewedAt?:string|null;
  allowedActions:{submit:boolean;help:boolean;proposeDeadline:boolean;start:boolean;editPlan:boolean};
}

export interface SubmissionDto {
  id:string;checkpointId:string;submittedBy:string;resultText:string;
  evidenceUrl:string; evidenceImageUrl?:string|null;submittedAt:string;deadlineAtSubmission:string;planSnapshot:string;
}

export interface CheckpointDto {
  id:string;opensAt:string;closesAt:string;timezoneId:string;status:'OPEN'|'CLOSED';recoveredLate:boolean;
}

export interface DashboardTaskDto extends TaskSummaryDto {
  assigneeName:string;overdue:boolean;hasHelp:boolean;hasSupportPost:boolean;
  submittedLate?:boolean;submissionCheckpointStatus?:string;canReview?:boolean;
}

export interface MemberCardDto {
  id:string;name:string;risk:'neutral'|'green'|'yellow'|'red';
  overdueCount:number;fixCount:number;helpCount:number;missingReport:boolean;taskCount:number;doneCount:number;
  thisWeekRemaining?:number;missedCheckpoints?:number;pendingReviewCount?:number;
}

export interface DashboardDto {
  checkpoint:CheckpointDto|null;progress:{done:number;total:number;percent:number|null};
  overdueCount:number;helpCount:number;pendingReviewCount:number;missingReportCount:number;
  memberCards:MemberCardDto[];priorityTasks:DashboardTaskDto[];
  week?:number;totalWeeks?:number;teamHealth?:'ON_TRACK'|'SLIGHT_DELAY'|'CRITICAL';runId?:string;
}

export interface PlanRevisionDto {
  id:string;status:string;title:string;description:string;expectedOutput:string;
  startAt:string;deadlineAt:string;difficulty:string;
  reviewerComment?:string|null;baselineJson?:string|null;legacyIncomplete?:boolean;
}

export interface DeadlineEventDto {
  id:string;kind:string;oldDeadlineAt:string;newDeadlineAt:string;
  note?:string|null;createdAt:string;
}

export interface HelpRequestDto {
  id:string;taskId:string;taskTitle?:string;requesterId:string;
  privateReason:string;requestedSupport:string;status:string;createdAt?:string;
}

export interface CheckpointReportSummaryDto {
  id:string;userId:string;displayName:string;status:string;
  submittedAt:string|null;closedAt:string|null;taskCount:number;
}

export interface ReportTaskDto {
  id:string;title:string;workStatus:WorkStatus;deadlineAt:string;
  submissionId:string|null;resultText:string|null;evidenceUrl:string|null;
  declaredState:'HAS_RESULT'|'NOT_FINISHED'|null;
  progressNote:string;blockerNote:string;
}

export interface CheckpointReportDto {
  id?:string;status:string;version:number;complete:boolean;notRequired:boolean;
  closesAt:string;items:ReportTaskDto[];
}

export interface CheckpointMemberReportDto {
  id:string;status:string;submittedAt:string|null;closedAt:string|null;
  items:ReportTaskDto[];
}

export interface MemberOptionDto { id:string;displayName:string;role:'LEAD'|'MEMBER' }
