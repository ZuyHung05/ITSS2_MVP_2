import { DashboardDialogsComponent } from './dashboard-dialogs/dashboard-dialogs.component';
import { DashboardApiService } from '../../core/api/dashboard-api.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { workStatusLabel } from '../../shared/utils/phase2.util';
import { Phase2ApiService } from '../../core/api/phase2-api.service';
import { CheckpointMemberReportDto, CheckpointReportSummaryDto, DashboardDto, DashboardTaskDto, HelpRequestDto, MemberCardDto, MemberOptionDto, ModuleDto, PlanRevisionDto, SubmissionDto, TaskDetailDto } from '../../core/models/phase2.models';

@Component({selector:'app-team-dashboard',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule,NzIconModule,DashboardDialogsComponent],templateUrl:'./team-dashboard.component.html',styleUrl:'./team-dashboard.component.less'})
export class TeamDashboardComponent implements OnChanges {
  viewSnapshot:any=this;
  private refreshView(){this.viewSnapshot=new Proxy(this,{});this.cd.detectChanges()}
  @Input() workspaceId=''; @Input() lead=false;
  data:DashboardDto|null=null; error=''; busy=false; memberId=''; priorityPage=0;planOpen=false; plans:PlanRevisionDto[]=[]; planComment='';
  reviewOpen=false; reviewing:(DashboardTaskDto&{submission:SubmissionDto})|null=null; reviewDecision='ACCEPTED'; reviewComment=''; nextDeadline='';
  private reviewRetry:{body:string;key:string}|null=null;
  supportOpen=false;supportTask:DashboardTaskDto|null=null;supportDetail:TaskDetailDto|null=null;publicDescription='';
  scheduleOpen=false;scheduleWeekday=5;scheduleTime='23:59';scheduleZone='Asia/Ho_Chi_Minh';
  followOpen=false;followTask:DashboardTaskDto|null=null;followDeadline='';followComment='';
  helpOpen=false;helpRequests:HelpRequestDto[]=[];
  reportsOpen=false;reports:CheckpointReportSummaryDto[]=[];selectedReport:CheckpointMemberReportDto|null=null;
  detailOpen=false;detailTask:TaskDetailDto|null=null;detailSubmissions:SubmissionDto[]=[];
  moduleOpen=false;moduleList:ModuleDto[]=[];memberOptions:MemberOptionDto[]=[];moduleForm={id:'',title:'',assigneeUserId:''};moduleError='';
  constructor(private dashboardApi:DashboardApiService,private cd:ChangeDetectorRef,private phase2Api:Phase2ApiService){}
  private api(p:string){return this.dashboardApi.url(this.workspaceId,p)}
  private options(){return {headers:{Authorization:`Bearer ${localStorage.getItem('hanare_token')}`}}}
  private message(e:unknown){const body=(e as HttpErrorResponse)?.error as {detail?:string;message?:string}|undefined;return body?.detail||body?.message||'Không tải được dữ liệu. Hãy thử lại.'}
  async ngOnChanges(){if(this.workspaceId)await this.load()}
  async load(){try{this.error='';this.data=await firstValueFrom(this.dashboardApi.get<DashboardDto>(this.api('/dashboard'+(this.memberId?`?memberId=${this.memberId}`:'')),this.options()))}catch(e){this.error=this.message(e)}this.refreshView()}
  get tasks():DashboardTaskDto[]{return this.data?.priorityTasks||[]}
  get pagedTasks(){return this.tasks.slice(this.priorityPage*10,(this.priorityPage+1)*10)}
  get pageCount(){return Math.max(1,Math.ceil(this.tasks.length/10))}
  get cards(){return this.data?.memberCards||[]}
  get checkpointLabel(){const c=this.data?.checkpoint;return c?`Chốt ${new Date(c.closesAt).toLocaleString('vi-VN',{timeZone:c.timezoneId})} · ${c.status==='OPEN'?'Đang mở':'Đã chốt'}${c.recoveredLate?' · Lịch sử chưa đầy đủ':''}`:'Chưa đặt lịch Checkpoint'}
  label(t:DashboardTaskDto){return workStatusLabel(t.workStatus)}
  statusLabel(t:DashboardTaskDto){return t.overdue?'Quá hạn':t.workStatus==='FIX_REQUIRED'?'Cần sửa':this.label(t)}
  statusClass(t:DashboardTaskDto){return t.overdue?'rose':t.workStatus==='DONE'?'green':['FIX_REQUIRED','UPDATE_REQUIRED'].includes(t.workStatus)?'amber':t.workStatus==='SUBMITTED'?'blue':'gray'}
  difficultyClass(value:string){return value==='HARD'?'rose':value==='MEDIUM'?'amber':'green'}
  handoffTask(t:DashboardTaskDto){return t.assigneeUserId!==t.originalAssigneeUserId}
  choose(member:MemberCardDto){this.memberId=this.memberId===member.id?'':member.id;this.priorityPage=0;this.load()}
  async openPlans(){try{this.plans=await this.phase2Api.listAll<PlanRevisionDto>(this.api('/plan-revisions'),this.options().headers);this.planOpen=true}catch(e){this.error=this.message(e)}this.refreshView()}
  async decidePlan(p:PlanRevisionDto,approve:boolean){if(this.busy)return;if(!approve&&!this.planComment.trim()){this.error='Nhập nhận xét khi trả lại kế hoạch.';return}this.busy=true;try{await firstValueFrom(this.dashboardApi.post(this.api(`/plan-revisions/${p.id}/${approve?'approve':'request-revision'}`),approve?{}:{comment:this.planComment},this.options()));this.planComment='';await this.openPlans();await this.load()}catch(e){this.error=this.message(e)}finally{this.busy=false;this.refreshView()}}
  async openReview(t:DashboardTaskDto){try{const submissions=await this.phase2Api.listAll<SubmissionDto>(this.api(`/tasks/${t.id}/submissions`),this.options().headers);this.reviewing={...t,submission:submissions[0]};this.reviewDecision='ACCEPTED';this.reviewComment='';this.nextDeadline='';this.reviewRetry=null;this.reviewOpen=true}catch(e){this.error=this.message(e)}this.refreshView()}
  async submitReview(){if(!this.reviewing||this.busy)return;if(this.reviewDecision!=='ACCEPTED'&&(!this.reviewComment.trim()||!this.nextDeadline)){this.error='Nhập nhận xét và hạn xử lý tiếp.';return}this.busy=true;try{const body={expectedVersion:this.reviewing.version,decision:this.reviewDecision,comment:this.reviewComment,nextDeadlineAt:this.reviewDecision==='ACCEPTED'?null:new Date(this.nextDeadline).toISOString()};const fingerprint=JSON.stringify(body);if(this.reviewRetry?.body!==fingerprint)this.reviewRetry={body:fingerprint,key:crypto.randomUUID()};await firstValueFrom(this.dashboardApi.post(this.api(`/submissions/${this.reviewing.submission.id}/reviews`),body,{headers:{...this.options().headers,'Idempotency-Key':this.reviewRetry!.key}}));this.reviewRetry=null;this.reviewOpen=false;await this.load()}catch(e){this.error=this.message(e)}finally{this.busy=false;this.refreshView()}}
  async openSupport(t:DashboardTaskDto){
    this.supportTask=t;this.supportDetail=null;this.publicDescription='';this.error='';
    try{this.supportDetail=await firstValueFrom(this.dashboardApi.get<TaskDetailDto>(this.api(`/tasks/${t.id}`),this.options()));this.supportOpen=true}
    catch(e){this.error=this.message(e)}
    this.refreshView();
  }
  async publishSupport(){if(!this.supportTask||this.busy)return;if(this.publicDescription.trim().length<10){this.error='Mô tả công khai cần ít nhất 10 ký tự.';return}this.busy=true;try{await firstValueFrom(this.dashboardApi.post(this.api(`/tasks/${this.supportTask.id}/support-post`),{expectedVersion:this.supportTask.version,publicDescription:this.publicDescription},this.options()));this.supportOpen=false;await this.load()}catch(e){this.error=this.message(e)}finally{this.busy=false;this.refreshView()}}
  openSchedule(){this.scheduleOpen=true;this.refreshView()}
  async saveSchedule(){if(this.busy)return;this.busy=true;try{await firstValueFrom(this.dashboardApi.put(this.api('/checkpoint-schedule'),{weekday:Number(this.scheduleWeekday),localTime:this.scheduleTime,timezoneId:this.scheduleZone},this.options()));this.scheduleOpen=false;await this.load()}catch(e){this.error=this.message(e)}finally{this.busy=false;this.refreshView()}}
  openFollow(t:DashboardTaskDto){this.followTask=t;this.followDeadline='';this.followComment='';this.followOpen=true}
  async saveFollow(){if(!this.followTask||this.busy)return;if(!this.followDeadline||!this.followComment.trim()){this.error='Nhập hạn xử lý tiếp và nhận xét.';return}this.busy=true;try{await firstValueFrom(this.dashboardApi.post(this.api(`/tasks/${this.followTask.id}/follow-up-deadline`),{expectedVersion:this.followTask.version,nextDeadlineAt:new Date(this.followDeadline).toISOString(),comment:this.followComment},this.options()));this.followOpen=false;await this.load()}catch(e){this.error=this.message(e)}finally{this.busy=false;this.refreshView()}}
  async openHelp(){try{this.helpRequests=await this.phase2Api.listAll<HelpRequestDto>(this.api('/help-requests'),this.options().headers);this.helpOpen=true}catch(e){this.error=this.message(e)}this.refreshView()}
  async resolveHelp(h:HelpRequestDto){try{await firstValueFrom(this.dashboardApi.post(this.api(`/help-requests/${h.id}/resolve`),{},this.options()));await this.openHelp();await this.load()}catch(e){this.error=this.message(e)}this.refreshView()}
  async openReports(){const id=this.data?.checkpoint?.id;if(!id)return;try{this.reports=await this.phase2Api.listAll<CheckpointReportSummaryDto>(this.api(`/checkpoints/${id}/reports`),this.options().headers);this.selectedReport=null;this.reportsOpen=true}catch(e){this.error=this.message(e)}this.refreshView()}
  async showReport(r:CheckpointReportSummaryDto){const id=this.data?.checkpoint?.id;try{this.selectedReport=await firstValueFrom(this.dashboardApi.get<CheckpointMemberReportDto>(this.api(`/checkpoints/${id}/reports/${r.userId}`),this.options()))}catch(e){this.error=this.message(e)}this.refreshView()}
  async openDetail(t:DashboardTaskDto){try{this.detailTask=await firstValueFrom(this.dashboardApi.get<TaskDetailDto>(this.api(`/tasks/${t.id}`),this.options()));this.detailSubmissions=this.lead?await this.phase2Api.listAll<SubmissionDto>(this.api(`/tasks/${t.id}/submissions`),this.options().headers):[];this.detailOpen=true}catch(e){this.error=this.message(e)}this.refreshView()}
  async openModules(){this.moduleError='';try{const [modules,members]=await Promise.all([
      this.phase2Api.listAll<ModuleDto>(this.api('/modules'),this.options().headers),
      firstValueFrom(this.dashboardApi.get<MemberOptionDto[]>(this.api('/members'),this.options()))]);
    this.moduleList=modules;this.memberOptions=members.filter(m=>m.role==='MEMBER');this.resetModuleForm();this.moduleOpen=true;
  }catch(e){this.error=this.message(e)}this.refreshView()}
  resetModuleForm(){this.moduleForm={id:'',title:'',assigneeUserId:''};this.moduleError=''}
  selectModule(m:ModuleDto){this.moduleForm={id:m.id,title:m.title,assigneeUserId:m.assigneeUserId};this.moduleError=''}
  async saveModule(){if(this.busy)return;if(!this.moduleForm.title.trim()||!this.moduleForm.assigneeUserId){this.moduleError='Nhập tên module và chọn Member phụ trách.';return}
    this.busy=true;this.moduleError='';try{const body={title:this.moduleForm.title.trim(),assigneeUserId:this.moduleForm.assigneeUserId};
      if(this.moduleForm.id)await firstValueFrom(this.dashboardApi.patch(this.api(`/modules/${this.moduleForm.id}`),body,this.options()));
      else await firstValueFrom(this.dashboardApi.post(this.api('/modules'),body,this.options()));
      this.moduleList=await this.phase2Api.listAll<ModuleDto>(this.api('/modules'),this.options().headers);this.resetModuleForm();
    }catch(e){this.moduleError=this.message(e)}finally{this.busy=false;this.refreshView()}}
}
