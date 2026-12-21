import { inject } from '@angular/core';
import { demoError } from '../../../shared/utils/demo-error';
import { SessionService } from '../../../core/auth/session.service';
import { TaskDrawerComponent } from '../task-drawer/task-drawer.component';
import { TaskDialogsComponent } from '../task-dialogs/task-dialogs.component';
import { TasksApiService } from '../../../core/api/tasks-api.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { canEditResult, validFutureDate, validHelpFields, validPlanFields } from '../../../shared/utils/phase2.util';
import { Phase2ApiService } from '../../../core/api/phase2-api.service';
import { CheckpointDto, CheckpointReportDto, DeadlineEventDto, HelpRequestDto, ModuleDto, PlanRevisionDto, ReportTaskDto, SubmissionDto, TaskDetailDto, TaskSummaryDto } from '../../../core/models/phase2.models';

@Component({
  selector: 'app-my-tasks', standalone: true,
  imports: [CommonModule, FormsModule, NzDrawerModule, NzModalModule, NzButtonModule, NzIconModule,TaskDrawerComponent,TaskDialogsComponent],
  templateUrl: './my-tasks.component.html', styleUrl: './my-tasks.component.less'
})
export class MyTasksComponent implements OnChanges {
  private readonly session=inject(SessionService);
  viewSnapshot:any=this;
  private refreshView(){this.viewSnapshot=new Proxy(this,{});this.cd.detectChanges()}
  @Input() workspaceId = '';
  @Input() lead = false;
  tasks: TaskSummaryDto[] = []; modules: ModuleDto[] = []; selected: TaskDetailDto|null = null; submissions: SubmissionDto[] = [];
  planHistory:PlanRevisionDto[]=[];deadlineHistory:DeadlineEventDto[]=[];
  drawerOpen = false; createOpen = false; busy = false; loadingTasks = true; error = ''; formError = '';
  reportOpen = false; reportBusy = false; reportLoading = false; reportError = ''; checkpoint: CheckpointDto|null = null; report: CheckpointReportDto|null = null;
  private mutationKeys=new Map<string,{body:string;key:string}>();
  search = ''; status = ''; difficulty = '';
  taskPage=0;
  resultText = ''; evidenceUrl = '';
  imageFile:File|null=null;imagePreview='';imageUrl='';
  get week6(){return this.workspaceId==='26000000-0000-4000-8000-000000000001'}
  get sampleImage(){return sessionStorage.getItem('hanare_demo_image')||''}
  chooseImage(event:Event){const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;if(this.imagePreview.startsWith('blob:'))URL.revokeObjectURL(this.imagePreview);this.imageFile=file;this.imageUrl='';this.imagePreview=URL.createObjectURL(file);this.mutationKeys.delete('image');this.formError=''}
  useSample(){if(!this.sampleImage)return;if(this.imagePreview.startsWith('blob:'))URL.revokeObjectURL(this.imagePreview);this.imageFile=null;this.imageUrl=this.sampleImage;this.imagePreview=this.sampleImage;this.formError=''}
  helpOpen = false; helpReason = ''; requestedSupport = ''; helpError = ''; helps: HelpRequestDto[] = [];
  deadlineOpen = false; proposedDeadline = ''; deadlineError = '';
  proposalOpen=false; proposalError='';proposal={title:'',description:'',expectedOutput:'',startAt:'',deadlineAt:'',difficulty:'MEDIUM'};
  draft = { moduleId: '', title: '', description: '', expectedOutput: '', startAt: '', deadlineAt: '', difficulty: 'MEDIUM' };
  editingTask:TaskDetailDto|null=null;
  get draftModuleOptions(){const edit=this.editingTask;return edit&&!this.modules.some(m=>m.id===edit.moduleId)
    ?[{id:edit.moduleId,title:edit.moduleTitle||'Module hiện tại',assigneeUserId:edit.assigneeUserId},...this.modules]:this.modules}
  constructor(private tasksApi: TasksApiService, private cd: ChangeDetectorRef, private phase2Api: Phase2ApiService) {}
  private api(p:string){return this.tasksApi.url(this.workspaceId,p)}
  private options() { return { headers: { Authorization: `Bearer ${this.session.token}` } }; }
  private message(e: unknown) { if(this.week6)return demoError(e);const error=e as HttpErrorResponse;const body=error?.error as {detail?:string;message?:string}|undefined;
    return body?.detail || body?.message || error?.statusText || 'Có lỗi xảy ra. Hãy thử lại.'; }
  private keyFor(operation:string,body:unknown){const fingerprint=JSON.stringify(body);const old=this.mutationKeys.get(operation);
    if(old?.body===fingerprint)return old.key;const key=crypto.randomUUID();this.mutationKeys.set(operation,{body:fingerprint,key});return key}
  private loadedWorkspace='';
  private loadVersion=0;
  async ngOnChanges() {
    if(this.workspaceId===this.loadedWorkspace)return;
    this.loadedWorkspace=this.workspaceId;
    this.mutationKeys.clear();this.drawerOpen=false;this.selected=null;this.reportOpen=false;this.report=null;
    this.tasks=[];this.modules=[];this.checkpoint=null;this.taskPage=0;
    if(this.workspaceId)await this.load();
  }
  async load() {
    const version=++this.loadVersion;
    const workspaceId=this.workspaceId;
    const url=(path:string)=>this.tasksApi.url(workspaceId,path);
    this.loadingTasks = true; this.error = ''; this.refreshView();
    try {
      const page = await firstValueFrom(this.tasksApi.get<{items:TaskSummaryDto[];total:number}>(url('/tasks?assignee=me&page=0&size=100'), this.options()));
      const tasks=[...page.items];
      for(let n=1;tasks.length<page.total;n++){
        const next=await firstValueFrom(this.tasksApi.get<{items:TaskSummaryDto[];total:number}>(url(`/tasks?assignee=me&page=${n}&size=100`),this.options()));
        if(!next.items.length)break;tasks.push(...next.items);
      }
      const modules = await this.phase2Api.listAll<ModuleDto>(url('/modules'),this.options().headers);
      let checkpoint:CheckpointDto|null=null;
      try { checkpoint = await firstValueFrom(this.tasksApi.get<CheckpointDto>(url('/checkpoints/current'), this.options())); }
      catch { /* A workspace may not have a checkpoint yet. */ }
      if(version!==this.loadVersion || workspaceId!==this.workspaceId)return;
      this.tasks=tasks;this.modules=modules;this.checkpoint=checkpoint;
      this.taskPage=0;
    } catch (e) {
      if(version!==this.loadVersion || workspaceId!==this.workspaceId)return;
      this.error = this.message(e);
    }
    finally { if(version===this.loadVersion && workspaceId===this.workspaceId)this.loadingTasks = false; }
    this.refreshView();
    const linkedTask=new URLSearchParams(location.search).get('taskId');
    if(!this.error&&linkedTask&&this.tasks.some(task=>task.id===linkedTask)&&!this.drawerOpen)
      setTimeout(()=>{if(!this.drawerOpen)this.open({id:linkedTask});},100);
  }
  get visibleTasks() {
    return this.tasks.filter(t => (!this.search || t.title.toLocaleLowerCase().includes(this.search.toLocaleLowerCase()))
      && (!this.status || t.workStatus === this.status) && (!this.difficulty || t.difficulty === this.difficulty))
      .sort((a,b) => this.priority(a)-this.priority(b) || new Date(a.currentDeadlineAt).getTime()-new Date(b.currentDeadlineAt).getTime() || a.id.localeCompare(b.id));
  }
  get hasFilters(){return !!(this.search || this.status || this.difficulty)}
  clearFilters(){this.search='';this.status='';this.difficulty='';this.taskPage=0}
  private priority(t:TaskSummaryDto){if(this.overdue(t))return 0;if(['FIX_REQUIRED','UPDATE_REQUIRED'].includes(t.workStatus))return 1;if(t.hasHelp)return 2;if(t.workStatus==='SUBMITTED')return 3;if(t.workStatus==='DONE')return 5;return 4}
  overdue(t:TaskSummaryDto){return t.planStatus==='APPROVED'&&!['SUBMITTED','DONE'].includes(t.workStatus)&&new Date(t.currentDeadlineAt).getTime()<Date.now()}
  handoffTask(t:TaskSummaryDto){return t.assigneeUserId!==t.originalAssigneeUserId}
  get pagedTasks(){return this.visibleTasks.slice(this.taskPage*10,(this.taskPage+1)*10)}
  get taskPageCount(){return Math.max(1,Math.ceil(this.visibleTasks.length/10))}
  get currentSubmission() { return this.submissions[0]; }
  get checkpointLabel(){const c=this.checkpoint;return c?`Chốt ${new Date(c.closesAt).toLocaleString('vi-VN',{timeZone:c.timezoneId})} · ${c.status==='OPEN'?'Đang mở':'Đã chốt'}${c.recoveredLate?' · Lịch sử chưa đầy đủ':''}`:'Chưa đặt lịch Checkpoint'}
  get reportLocked(){return this.checkpoint?.status==='CLOSED'||(this.checkpoint?.closesAt&&new Date(this.checkpoint.closesAt).getTime()<=Date.now())}
  get editable() { return canEditResult(this.selected,this.lead); }
  get fixRequired() { return ['FIX_REQUIRED', 'UPDATE_REQUIRED'].includes(this.selected?.workStatus||''); }
  get submitted() { return this.selected?.workStatus === 'SUBMITTED'; }
  get done() { return this.selected?.workStatus === 'DONE'; }
  get drawerWidth() { return window.innerWidth <= 700 ? '100vw' : '500px'; }
  get handoff() { return !!this.selected && this.handoffTask(this.selected); }
  get statusLabel() { if(this.selected&&this.overdue(this.selected))return 'Quá hạn';
    return ({ TODO: 'Chưa bắt đầu', IN_PROGRESS: 'Đang làm', SUBMITTED: this.week6?'Chờ duyệt':'Chờ TL duyệt',
      FIX_REQUIRED: 'Cần sửa', UPDATE_REQUIRED: 'Cần cập nhật', DONE: this.week6?'Đã xong':'DONE' } as Record<string, string>)[this.selected?.workStatus||'']
      || ({ DRAFT: 'Nháp', PENDING_APPROVAL: 'Chờ duyệt KH', REVISION_REQUIRED: 'Sửa kế hoạch' } as Record<string, string>)[this.selected?.planStatus||''] || '';
  }
  rowLabel(t: TaskSummaryDto) { return this.overdue(t)?'Quá hạn':t.planStatus !== 'APPROVED' ? ({ DRAFT: 'Nháp', PENDING_APPROVAL: 'Chờ duyệt KH', REVISION_REQUIRED: 'Sửa kế hoạch' } as Record<string,string>)[t.planStatus] || t.planStatus
    : ({ TODO: 'Chưa bắt đầu', IN_PROGRESS: 'Đang làm', SUBMITTED: this.week6?'Chờ duyệt':'Chờ TL duyệt', FIX_REQUIRED: 'Cần sửa', UPDATE_REQUIRED: 'Cần cập nhật', DONE: this.week6?'Đã xong':'DONE' } as Record<string,string>)[t.workStatus] || t.workStatus; }
  badge(t: TaskSummaryDto) { if(this.overdue(t))return 'rose'; if (t.workStatus === 'DONE') return 'green'; if (t.workStatus === 'SUBMITTED') return 'blue';
    if (['FIX_REQUIRED', 'UPDATE_REQUIRED'].includes(t.workStatus)) return 'amber';
    if (t.planStatus !== 'APPROVED') return 'gray';
    if (new Date(t.currentDeadlineAt).getTime() < Date.now()) return 'rose'; return 'gray'; }
  difficultyClass(value: string) { return value === 'HARD' ? 'rose' : value === 'MEDIUM' ? 'amber' : 'green'; }
  async open(t: Pick<TaskSummaryDto,'id'>) {
    try {
      if(this.selected?.id!==t.id){if(this.imagePreview.startsWith('blob:'))URL.revokeObjectURL(this.imagePreview);this.imagePreview='';this.imageFile=null;this.imageUrl='';this.helpReason='';this.requestedSupport='';this.mutationKeys.clear();this.helpError='';this.proposedDeadline='';this.deadlineError='';this.helpOpen=false;this.deadlineOpen=false;}
      this.formError = ''; this.selected = await firstValueFrom(this.tasksApi.get<TaskDetailDto>(this.api(`/tasks/${t.id}`), this.options()));
      this.submissions = await this.phase2Api.listAll<SubmissionDto>(this.api(`/tasks/${t.id}/submissions`),this.options().headers);
      this.planHistory=this.week6?[]:await this.phase2Api.listAll<PlanRevisionDto>(this.api(`/tasks/${t.id}/plan-revisions`),this.options().headers);
      this.deadlineHistory=await this.phase2Api.listAll<DeadlineEventDto>(this.api(`/tasks/${t.id}/deadline-history`),this.options().headers);
      this.helps = !this.week6&&!this.lead ? await this.phase2Api.listAll<HelpRequestDto>(this.api(`/tasks/${t.id}/help-requests`),this.options().headers) : [];
      if(this.week6&&this.submissions[0]?.evidenceImageUrl){const image=this.submissions[0].evidenceImageUrl;if(this.imagePreview.startsWith('blob:'))URL.revokeObjectURL(this.imagePreview);this.imagePreview=image.startsWith('/api/evidence-images/')?URL.createObjectURL(await firstValueFrom(this.tasksApi.image(image))):image;this.imageFile=null;this.imageUrl=''}
      this.resultText = ''; this.evidenceUrl = ''; this.drawerOpen = true; this.refreshView();
    } catch (e) { this.error = this.message(e); this.refreshView(); }
  }
  close() { if(this.imagePreview.startsWith('blob:'))URL.revokeObjectURL(this.imagePreview);this.imagePreview='';this.imageFile=null;this.imageUrl='';this.drawerOpen = false; this.selected = null; this.submissions = [];this.planHistory=[];this.deadlineHistory=[]; this.helps=[];this.helpOpen=false;this.deadlineOpen=false;this.mutationKeys.clear(); }
  async proposeDeadline() {
    if (!this.editable || !this.selected || this.busy) return;
    if (!validFutureDate(this.proposedDeadline)) {this.deadlineError='Chọn hạn mới trong tương lai.';return;}
    this.busy=true;this.deadlineError='';
    try {await firstValueFrom(this.tasksApi.post(this.api(`/tasks/${this.selected.id}/deadline-proposals`),
      {expectedVersion:this.selected.version,deadlineAt:new Date(this.proposedDeadline).toISOString()},this.options()));
      this.deadlineOpen=false;this.proposedDeadline='';this.deadlineError='Đã gửi TL duyệt. Hạn hiện tại chưa đổi.';
    } catch(e){this.deadlineError=this.message(e)} finally {this.busy=false;this.refreshView()}
  }
  openProposal(){if(!this.editable||!this.selected)return;const t=this.selected;this.proposal={title:t.title,description:t.description,expectedOutput:t.expectedOutput,startAt:this.localInput(t.startAt),deadlineAt:this.localInput(t.currentDeadlineAt),difficulty:t.difficulty};this.proposalError='';this.proposalOpen=true}
  private localInput(v:string){const d=new Date(v);const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16)}
  async sendProposal(){if(!this.editable||!this.selected||this.busy)return;
    if(!validPlanFields(this.proposal)){this.proposalError='Điền đủ nội dung và chọn ngày hợp lệ.';return}
    this.busy=true;this.proposalError='';try{await firstValueFrom(this.tasksApi.post(this.api(`/tasks/${this.selected.id}/plan-proposals`),{...this.proposal,expectedVersion:this.selected.version,startAt:new Date(this.proposal.startAt).toISOString(),deadlineAt:new Date(this.proposal.deadlineAt).toISOString()},this.options()));this.proposalOpen=false}
    catch(e){this.proposalError=this.message(e)}finally{this.busy=false;this.refreshView()}
  }
  async askHelp() {
    if (!this.editable || !this.selected || this.busy) return;
    if (!this.week6 && !validHelpFields(this.helpReason,this.requestedSupport)) { this.helpError='Nhập vướng mắc và hỗ trợ mong muốn.';return; }
    this.busy=true;this.helpError='';
    try {const body=this.week6?{expectedVersion:this.selected.version}:{expectedVersion:this.selected.version,privateReason:this.helpReason,requestedSupport:this.requestedSupport};
      const operation=`help:${this.selected.id}`;await firstValueFrom(this.tasksApi.post(this.week6?this.tasksApi.globalUrl(`/tasks/${this.selected.id}/help-request`):this.api(`/tasks/${this.selected.id}/help-requests`),
      body,{headers:{...this.options().headers,'Idempotency-Key':this.keyFor(operation,body)}}));
      this.mutationKeys.delete(operation);this.helpOpen=false;this.helpReason='';this.requestedSupport='';await this.open({id:this.selected.id});await this.load();
    } catch(e){this.helpError=this.message(e)} finally {this.busy=false;this.refreshView()}
  }
  async submit() {
    if (!this.selected || !this.editable || this.busy) return;
    this.formError = '';
    if(this.week6 && !this.imageFile && !this.imageUrl){this.formError='Chọn ảnh minh chứng.';return}
    if (!this.week6 && (!this.resultText.trim() || !/^https:\/\/[^\s/]+/.test(this.evidenceUrl))) { this.formError = 'Nhập mô tả kết quả và link HTTPS hợp lệ.'; return; }
    this.busy = true;
    try {
      if(this.week6 && this.imageFile && !this.imageUrl){const data=new FormData();data.append('file',this.imageFile);const imageKey=this.keyFor('image',{name:this.imageFile.name,size:this.imageFile.size,lastModified:this.imageFile.lastModified});const uploaded=await firstValueFrom(this.tasksApi.post<{evidenceImageUrl:string}>(this.tasksApi.globalUrl(`/tasks/${this.selected.id}/evidence-image`),data,{headers:{...this.options().headers,'Idempotency-Key':imageKey}}));this.imageUrl=uploaded.evidenceImageUrl}
      const body=this.week6?{expectedVersion:this.selected.version,resultText:this.resultText,evidenceImageUrl:this.imageUrl}:{ expectedVersion: this.selected.version, resultText: this.resultText, evidenceUrl: this.evidenceUrl };
      const operation=`submission:${this.selected.id}`;
      const headers = { ...this.options().headers, 'Idempotency-Key': this.keyFor(operation,body) };
      await firstValueFrom(this.tasksApi.post(this.week6?this.tasksApi.globalUrl(`/tasks/${this.selected.id}/submit`):this.api(`/tasks/${this.selected.id}/submissions`),
        body, { headers }));
      this.mutationKeys.delete(operation);
      const id = this.selected.id; await this.load(); await this.open({ id });
    } catch (e) { this.formError = this.message(e); } finally { this.busy = false;this.refreshView(); }
  }
  async startWork() {
    if(!this.selected||this.lead||this.selected.planStatus!=='APPROVED'||this.selected.workStatus!=='TODO'||this.busy)return;
    this.busy=true;this.formError='';
    try{await firstValueFrom(this.tasksApi.patch(this.api(`/tasks/${this.selected.id}/work-status`),{expectedVersion:this.selected.version,status:'IN_PROGRESS'},this.options()));const id=this.selected.id;await this.load();await this.open({id})}
    catch(e){this.formError=this.message(e)}finally{this.busy=false;this.refreshView()}
  }
  async create() {
    if (this.busy) return;
    this.formError = '';
    if (!this.draft.moduleId || !validPlanFields(this.draft)) {
      this.formError = 'Điền đủ thông tin và kiểm tra ngày bắt đầu không sau deadline.'; return;
    }
    this.busy = true;
    try {
      const body = { ...this.draft, startAt: new Date(this.draft.startAt).toISOString(), deadlineAt: new Date(this.draft.deadlineAt).toISOString() };
      const task = this.editingTask
        ? await firstValueFrom(this.tasksApi.patch<TaskDetailDto>(this.api(`/tasks/${this.editingTask.id}/draft`),{...body,expectedVersion:this.editingTask.version},this.options()))
        : await firstValueFrom(this.tasksApi.post<TaskDetailDto>(this.api('/tasks'), body, this.options()));
      await firstValueFrom(this.tasksApi.post(this.api(`/tasks/${task.id}/plan-submit`), {}, this.options()));
      this.createOpen = false;this.editingTask=null;await this.load();this.close();
    } catch (e) { this.formError = this.message(e); } finally { this.busy = false; this.refreshView(); }
  }
  newTask(){this.editingTask=null;this.draft={moduleId:'',title:'',description:'',expectedOutput:'',startAt:'',deadlineAt:'',difficulty:'MEDIUM'};this.formError='';this.createOpen=true;this.refreshView()}
  editDraft(){if(!this.selected||this.lead||!['DRAFT','REVISION_REQUIRED'].includes(this.selected.planStatus))return;
    const t=this.selected;this.editingTask=t;this.formError='';this.draft={moduleId:t.moduleId,title:t.title,description:t.description,expectedOutput:t.expectedOutput,startAt:this.localInput(t.startAt),deadlineAt:this.localInput(t.currentDeadlineAt),difficulty:t.difficulty};this.createOpen=true;this.refreshView();
  }
  async openReport() {
    if(this.reportLoading)return;
    this.reportError = '';this.reportLoading=true;this.reportOpen=true;this.refreshView();
    try {
      this.checkpoint = await firstValueFrom(this.tasksApi.get<CheckpointDto>(this.api('/checkpoints/current'), this.options()));
      this.report = await firstValueFrom(this.tasksApi.get<CheckpointReportDto>(this.api(`/checkpoints/${this.checkpoint.id}/report`), this.options()));
      this.report.items = this.report.items.map((item: ReportTaskDto) => ({ ...item,
        declaredState: item.declaredState || (item.submissionId ? 'HAS_RESULT' : 'NOT_FINISHED'),
        progressNote: item.progressNote || '', blockerNote: item.blockerNote || '' }));
    } catch (e) { this.reportError = this.message(e); }
    finally {this.reportLoading=false;this.refreshView();}
  }
  async saveReport(submit: boolean) {
    if (this.reportBusy || !this.report || !this.checkpoint) return;
    this.reportError = '';
    if (submit && this.report.items.some((item: ReportTaskDto) => item.declaredState === 'NOT_FINISHED' && !item.progressNote.trim())) {
      this.reportError = 'Điền tiến độ cho từng task chưa hoàn thành.'; return;
    }
    this.reportBusy = true;
    try {
      const items = this.report.items.map((item: ReportTaskDto) => ({ taskId: item.id, declaredState: item.declaredState,
        progressNote: item.progressNote, blockerNote: item.blockerNote,
        submissionId: item.declaredState === 'HAS_RESULT' ? item.submissionId : null }));
      const path = `/checkpoints/${this.checkpoint.id}/report/${submit ? 'submit' : 'draft'}`;
      const body={expectedVersion:this.report.version,items};const operation=`report:${this.checkpoint.id}`;
      this.report = await firstValueFrom(submit
        ? this.tasksApi.post<CheckpointReportDto>(this.api(path), body, {headers:{...this.options().headers,'Idempotency-Key':this.keyFor(operation,body)}})
        : this.tasksApi.put<CheckpointReportDto>(this.api(path), body, this.options()));
      if (submit) {this.reportOpen = false;this.mutationKeys.delete(operation);}
    } catch (e) { this.reportError = this.message(e); }
    finally { this.reportBusy = false; this.refreshView(); }
  }
}
