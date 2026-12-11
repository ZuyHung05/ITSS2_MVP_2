export type TaskUiState = { planStatus:string; workStatus:string };

export function canEditResult(task:TaskUiState|null|undefined,lead:boolean):boolean {
  return !!task&&!lead&&task.planStatus==='APPROVED'
    && ['TODO','IN_PROGRESS','FIX_REQUIRED','UPDATE_REQUIRED'].includes(task.workStatus);
}

export function isReadOnlyResult(task:TaskUiState|null|undefined):boolean {
  return !!task&&['SUBMITTED','DONE'].includes(task.workStatus);
}

const labels:Record<string,string>={
  TODO:'Chưa bắt đầu',IN_PROGRESS:'Đang làm',SUBMITTED:'Chờ TL duyệt',
  FIX_REQUIRED:'Cần sửa',UPDATE_REQUIRED:'Cần cập nhật',DONE:'DONE'
};
export function workStatusLabel(status:string):string{return labels[status]||status}

export type PlanFields={title:string;description:string;expectedOutput:string;startAt:string;deadlineAt:string};
export function validPlanFields(plan:PlanFields):boolean{
  const start=Date.parse(plan.startAt),deadline=Date.parse(plan.deadlineAt);
  return !!plan.title.trim()&&!!plan.description.trim()&&!!plan.expectedOutput.trim()
    &&Number.isFinite(start)&&Number.isFinite(deadline)&&start<=deadline;
}
export function validHelpFields(privateReason:string,requestedSupport:string):boolean{
  return !!privateReason.trim()&&!!requestedSupport.trim();
}
export function validFutureDate(value:string,now=Date.now()):boolean{
  const timestamp=Date.parse(value);return Number.isFinite(timestamp)&&timestamp>now;
}
