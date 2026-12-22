import { SidebarResizerComponent } from './sidebar-resizer.component';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { inviteMatchesAccount, localReturnUrl } from '../utils/phase1.util';
import { MyTasksComponent } from '../../features/tasks/my-tasks/my-tasks.component';
import { TeamDashboardComponent } from '../../features/dashboard/team-dashboard.component';
import { SupportWorkspaceComponent } from '../../features/support/support-workspace.component';
import { ContributionsComponent } from '../../features/contributions/contributions.component';
import { AuthApiService } from '../../core/api/auth-api.service';
import { WorkspacesApiService } from '../../core/api/workspaces-api.service';
import { InvitationsApiService } from '../../core/api/invitations-api.service';
import { NotificationsApiService } from '../../core/api/notifications-api.service';
import { featureNavigation } from '../../core/navigation/feature-routes';
import { requiresLogin } from '../../core/guards/auth.guard';
import { SessionService } from '../../core/auth/session.service';
import { LoginPageComponent } from '../../features/auth/login/login-page.component';
import { RegisterPageComponent } from '../../features/auth/register/register-page.component';
import { InvitationPageComponent } from '../../features/invitations/invitation-page.component';
import { WorkspaceListComponent } from '../../features/workspaces/workspace-list.component';
import { MembersComponent } from '../../features/members/members.component';

@Component({selector:'app-root',standalone:true,imports:[CommonModule,SidebarResizerComponent,NzIconModule,FormsModule,NzButtonModule,NzModalModule,MyTasksComponent,TeamDashboardComponent,SupportWorkspaceComponent,ContributionsComponent,LoginPageComponent,RegisterPageComponent,InvitationPageComponent,WorkspaceListComponent,MembersComponent],templateUrl:'./app.component.html',styleUrl:'./app.component.less'})
export class AppComponent implements OnInit, OnDestroy {
  vmSnapshot:any=this;
  path=location.pathname; loading=false; menuOpen=false; modal=false; busy=false; error=''; success=''; email=''; password=''; displayName=''; workspaceName=''; inviteEmail=''; inviteLink=''; inviteGone=false; token=new URLSearchParams(location.search).get('token')||'';
  user:any=null; workspaces:any[]=[]; members:any[]=[]; invitations:any[]=[]; preview:any=null; workspaceId=''; role='';
  notifications:any[]=[];notificationOpen=false;
  readonly navigation=featureNavigation;
  constructor(private authApi:AuthApiService, private workspacesApi:WorkspacesApiService, private invitationsApi:InvitationsApiService, private notificationsApi:NotificationsApiService, private session:SessionService, private cd:ChangeDetectorRef) {}
  get auth(){return this.session.authenticated}
  get lead(){return this.role==='LEAD'}
  get inWorkspace(){return this.path!=='/workspaces' && !!this.workspaceId}
  get currentWorkspaceName(){return this.workspaces.find(w=>w.id===this.workspaceId)?.name || 'Nhóm'}
  get roleLabel(){return this.role==='LEAD'?'Trưởng nhóm':this.role==='MEMBER'?'Thành viên':''}
  statusLabel(status:string){return ({PENDING:'Đang chờ',ACCEPTED:'Đã chấp nhận',DECLINED:'Đã từ chối',EXPIRED:'Hết hạn',REVOKED:'Đã thu hồi'} as Record<string,string>)[status]||status}
  statusClass(status:string){return 'invite-status-'+status.toLowerCase()}
  get inviteEmailMismatch(){return !!this.user && !!this.preview && !inviteMatchesAccount(this.preview.invitedEmail,this.user.email)}
  private fail(e:any){this.error=e?.error?.detail||e?.error?.message||e?.statusText||'Có lỗi xảy ra. Thử lại.'; this.busy=false}
  async ngOnInit(){await this.load();this.cd.detectChanges()}
  async load(){this.loading=true;this.error='';this.inviteGone=false;if(requiresLogin(this.path,this.auth)){sessionStorage.setItem('returnUrl',location.pathname+location.search);this.go('/login');return;} if(this.path==='/invitations/accept'){try{this.preview=await this.invitationsApi.preview(this.token)}catch(e:any){if(e?.status===410){this.inviteGone=true;this.error=''}else this.fail(e)} }
    if(this.auth){try{[this.user,this.workspaces]=await Promise.all([this.authApi.me(),this.workspacesApi.list()]); const match=this.path.match(/^\/workspaces\/([^/]+)(?:\/(dashboard|members))?$/); if(match && !match[2]){history.replaceState({},'',`/workspaces/${match[1]}/dashboard`);this.path=location.pathname} const linkedWorkspace=new URLSearchParams(location.search).get('workspaceId');this.workspaceId=match?.[1]||linkedWorkspace||this.session.workspace||this.workspaces[0]?.id||''; this.role=this.workspaces.find(w=>w.id===this.workspaceId)?.role||''; await Promise.all([this.path.endsWith('/members')?this.loadMembers():Promise.resolve(),this.workspaceId?this.loadNotifications():Promise.resolve()])}catch(e:any){const expiredDemo=this.session.demo&&e?.status===401;if(expiredDemo)sessionStorage.setItem('returnUrl',location.pathname+location.search);this.session.clear();this.user=null;if(expiredDemo){this.workspaceId='';this.role='';history.replaceState({},'', '/login');this.path='/login';this.error=''}else this.fail(e)}} this.loading=false;this.vmSnapshot=new Proxy(this,{});this.cd.detectChanges(); }
  go(path:string){history.pushState({},'',path);this.path=location.pathname;this.token=new URLSearchParams(location.search).get('token')||this.token;this.menuOpen=false;this.error='';this.success='';this.cd.detectChanges();this.load().finally(()=>this.cd.detectChanges())}
  @HostListener('window:popstate') pop(){this.path=location.pathname;this.load().finally(()=>this.cd.detectChanges())}
  selectWorkspace(id:string){this.session.setWorkspace(id);this.workspaceId=id;this.role=this.workspaces.find(w=>w.id===id)?.role||'';this.go('/workspaces/'+id+'/dashboard')}
  async authSubmit(register:boolean){if(this.busy)return;this.busy=true;this.error='';try{if(register){await this.authApi.register(this.email,this.password,this.displayName);this.go('/login');this.success='Đăng ký thành công. Hãy đăng nhập.'}else{const r=await this.authApi.login(this.email,this.password);this.session.save(r.accessToken);this.user=r.user;this.go(localReturnUrl(sessionStorage.getItem('returnUrl')));sessionStorage.removeItem('returnUrl')}}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async createWorkspace(){if(this.busy)return;this.busy=true;this.error='';try{const w=await this.workspacesApi.create(this.workspaceName);this.modal=false;this.workspaceName='';this.workspaces=[w,...this.workspaces];this.selectWorkspace(w.id)}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async loadMembers(){if(!this.workspaceId)return;try{this.members=await this.workspacesApi.members(this.workspaceId);this.invitations=this.lead&&!this.session.demo?await this.invitationsApi.list(this.workspaceId):[]}catch(e){this.fail(e)}}
  async invite(){if(this.busy)return;this.busy=true;this.error='';try{const r=await this.invitationsApi.invite(this.workspaceId,this.inviteEmail);this.inviteLink=r.inviteLink||'';this.inviteEmail='';await this.loadMembers();this.success='Đã tạo lời mời'}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async changeInvite(i:any,resend:boolean){this.busy=true;try{const r=await this.invitationsApi.change(this.workspaceId,i.id,resend);this.inviteLink=r?.inviteLink||'';await this.loadMembers()}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async respond(accept:boolean){if(this.busy)return;this.busy=true;this.error='';try{const r=await this.invitationsApi.respond(accept,this.token);if(accept){this.session.setWorkspace(r.workspaceId);this.go('/workspaces/'+r.workspaceId+'/members')}else{this.go('/workspaces');this.success='Đã từ chối lời mời'}}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  loginForInvite(){sessionStorage.setItem('returnUrl',location.pathname+location.search);this.go('/login')}
  logout(){this.notificationOpen=false;this.notifications=[];this.session.clear();this.go('/login')}
  private notificationRequest=0;
  private notificationOwner='';
  private refreshing=false;
  private readonly notificationTimer=window.setInterval(()=>this.refreshNotifications(),5000);
  ngOnDestroy(){
    window.clearInterval(this.notificationTimer);
    this.notificationRequest++;
  }

  get unreadCount(){return this.notifications.filter(n=>!n.readAt).length}
  private notificationLabel(type:string, payload:any){
    if(type==='TASK_REVIEW' && payload.decision && payload.decision!=='ACCEPTED')return 'Kết quả cần chỉnh sửa';
    const labels:Record<string,string>={
      TASK_SUBMITTED:'Có kết quả chờ duyệt', TASK_REVIEW:'Kết quả đã được duyệt',
      SUPPORT_REVIEW:'Kết quả hỗ trợ đã được duyệt', SUPPORT_HANDOFF:'Việc hỗ trợ đã chuyển',
      SUPPORT_OFFER:'Có người đề nghị hỗ trợ', SUPPORT_POST_OPENED:'Có việc cần hỗ trợ',
      CHECKPOINT_REMINDER:'Sắp đến hạn báo cáo', CHECKPOINT_CLOSED:'Đã chốt kỳ báo cáo'
    };
    return labels[type] || (this.session.demo?'Thông báo mới':type);
  }
  @HostListener('window:focus')
  @HostListener('document:visibilitychange')
  refreshNotifications(){
    if(this.auth && this.inWorkspace && !this.loading && !document.hidden && !this.refreshing){
      void this.loadNotifications();
    }
  }
  toggleNotifications(){
    this.notificationOpen=!this.notificationOpen;
    if(this.notificationOpen)this.refreshNotifications();
  }
  @HostListener('document:keydown.escape')
  closeNotifications(){this.notificationOpen=false}
  notificationId(_:number,n:any){return n.id}
  async loadNotifications(){
    const workspace=this.workspaceId, owner=workspace+':'+this.user?.id;
    if(owner!==this.notificationOwner){
      this.notifications=[];
      this.notificationOpen=false;
      this.notificationOwner=owner;
    }
    const request=++this.notificationRequest;
    this.refreshing=true;
    try{
      const result=await this.notificationsApi.list(workspace);
      if(request!==this.notificationRequest || workspace!==this.workspaceId || !this.auth)return;
      const rows=Array.isArray(result)?result:(result?.items||[]);
      this.notifications=rows.map((n:any)=>{
        let payload=n.payload;
        if(typeof payload==='string'){
          try{payload=JSON.parse(payload)}catch{payload={}}
        }
        return {...n,payload:payload||{},label:this.notificationLabel(n.type,payload||{})};
      });
    }catch{
      // Preserve the last successful inbox during a temporary network error.
    }finally{
      if(request===this.notificationRequest){this.refreshing=false;this.cd.detectChanges()}
    }
  }
  async openNotification(n:any){
    const workspace=this.workspaceId;
    this.notificationOpen=false;
    if(!n.readAt)await this.readNotification(n);
    if(this.workspaceId!==workspace || !this.auth)return;
    const {postId,taskId,checkpointId}=n.payload;
    const params=new URLSearchParams({workspaceId:workspace});
    let path='/workspaces/'+encodeURIComponent(workspace)+'/dashboard';
    if(postId){
      path='/support-workspace';
      params.set('postId',postId);
    }else if(n.type==='SUPPORT_REVIEW'){
      path='/contributions';
    }else if(taskId){
      if(!this.lead)path='/my-tasks';
      params.set('taskId',taskId);
    }else if(checkpointId){
      params.set('checkpointId',checkpointId);
    }else return;
    location.assign(path+'?'+params);
  }
  async readNotification(n:any){
    const workspace=this.workspaceId;
    try{
      await this.notificationsApi.read(workspace,n.id);
      if(this.workspaceId!==workspace)return;
      const current=this.notifications.find(item=>item.id===n.id);
      if(current)current.readAt=new Date().toISOString();
    }catch(e){this.fail(e)}
    this.cd.detectChanges();
  }
}
