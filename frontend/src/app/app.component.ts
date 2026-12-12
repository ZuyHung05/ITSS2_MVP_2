import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { inviteMatchesAccount, localReturnUrl } from './phase1.util';
import { MyTasksComponent } from './my-tasks.component';
import { TeamDashboardComponent } from './team-dashboard.component';
import { Phase3Component } from './phase3.component';

@Component({selector:'app-root',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule,MyTasksComponent,TeamDashboardComponent,Phase3Component],templateUrl:'./app.component.html',styleUrl:'./app.component.less'})
export class AppComponent implements OnInit {
  path=location.pathname; loading=false; menuOpen=false; modal=false; busy=false; error=''; success=''; email=''; password=''; displayName=''; workspaceName=''; inviteEmail=''; inviteLink=''; inviteGone=false; token=new URLSearchParams(location.search).get('token')||'';
  user:any=null; workspaces:any[]=[]; members:any[]=[]; invitations:any[]=[]; preview:any=null; workspaceId=''; role='';
  notifications:any[]=[];notificationOpen=false;
  readonly navigation=[{path:'/dashboard',label:'Team Dashboard'},{path:'/my-tasks',label:'My Tasks'},{path:'/support-workspace',label:'Support Workspace'},{path:'/contributions',label:'My Contributions'},{path:'/members',label:'Members'}];
  constructor(private http:HttpClient, private cd:ChangeDetectorRef) {}
  get auth(){return !!localStorage.getItem('hanare_token')}
  get lead(){return this.role==='LEAD'}
  get inWorkspace(){return this.path!=='/workspaces' && !!this.workspaceId}
  get currentWorkspaceName(){return this.workspaces.find(w=>w.id===this.workspaceId)?.name || 'Workspace'}
  get roleLabel(){return this.role==='LEAD'?'TL':this.role==='MEMBER'?'Member':''}
  statusLabel(status:string){return ({PENDING:'Đang chờ',ACCEPTED:'Đã chấp nhận',DECLINED:'Đã từ chối',EXPIRED:'Hết hạn',REVOKED:'Đã thu hồi'} as Record<string,string>)[status]||status}
  statusClass(status:string){return 'invite-status-'+status.toLowerCase()}
  get inviteEmailMismatch(){return !!this.user && !!this.preview && !inviteMatchesAccount(this.preview.invitedEmail,this.user.email)}
  private url(p:string){return 'http://127.0.0.1:8080/api'+p}
  private opts(){return {headers:{Authorization:'Bearer '+localStorage.getItem('hanare_token')}}}
  private request(method:string,p:string,body?:any){return this.http.request<any>(method,this.url(p),{...this.opts(),body}).toPromise()}
  private fail(e:any){this.error=e?.error?.detail||e?.error?.message||e?.statusText||'Có lỗi xảy ra. Thử lại.'; this.busy=false}
  async ngOnInit(){await this.load();this.cd.detectChanges()}
  async load(){this.loading=true;this.error='';this.inviteGone=false;if(!this.auth && this.path!=='/login' && this.path!=='/register' && this.path!=='/invitations/accept'){sessionStorage.setItem('returnUrl',location.pathname+location.search);this.go('/login');return;} if(this.path==='/invitations/accept'){try{this.preview=await this.request('GET','/invitations/preview?token='+encodeURIComponent(this.token))}catch(e:any){if(e?.status===410){this.inviteGone=true;this.error=''}else this.fail(e)} }
    if(this.auth){try{this.user=await this.request('GET','/auth/me'); this.workspaces=await this.request('GET','/workspaces'); if(this.path.includes('/workspaces/')&&this.path.endsWith('/members')) this.workspaceId=this.path.split('/')[2]; else this.workspaceId=localStorage.getItem('hanare_workspace')||this.workspaces[0]?.id||''; this.role=this.workspaces.find(w=>w.id===this.workspaceId)?.role||''; if(this.path.endsWith('/members')) await this.loadMembers();if(this.workspaceId)await this.loadNotifications()}catch(e){localStorage.removeItem('hanare_token');this.user=null;this.fail(e)}} this.loading=false;this.cd.detectChanges(); }
  go(path:string){history.pushState({},'',path);this.path=location.pathname;this.token=new URLSearchParams(location.search).get('token')||this.token;this.menuOpen=false;this.error='';this.success='';this.cd.detectChanges();this.load().finally(()=>this.cd.detectChanges())}
  @HostListener('window:popstate') pop(){this.path=location.pathname;this.load().finally(()=>this.cd.detectChanges())}
  selectWorkspace(id:string){localStorage.setItem('hanare_workspace',id);this.workspaceId=id;this.role=this.workspaces.find(w=>w.id===id)?.role||'';this.go('/workspaces/'+id+'/members')}
  async authSubmit(register:boolean){if(this.busy)return;this.busy=true;this.error='';try{if(register){await this.request('POST','/auth/register',{email:this.email,password:this.password,displayName:this.displayName});this.go('/login');this.success='Đăng ký thành công. Hãy đăng nhập.'}else{const r=await this.request('POST','/auth/login',{email:this.email,password:this.password});localStorage.setItem('hanare_token',r.accessToken);this.user=r.user;this.go(localReturnUrl(sessionStorage.getItem('returnUrl')));sessionStorage.removeItem('returnUrl')}}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async createWorkspace(){if(this.busy)return;this.busy=true;this.error='';try{const w=await this.request('POST','/workspaces',{name:this.workspaceName});this.modal=false;this.workspaceName='';this.workspaces=[w,...this.workspaces];this.selectWorkspace(w.id)}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async loadMembers(){if(!this.workspaceId)return;try{this.members=await this.request('GET','/workspaces/'+this.workspaceId+'/members');this.invitations=this.lead?await this.request('GET','/workspaces/'+this.workspaceId+'/invitations'):[]}catch(e){this.fail(e)}}
  async invite(){if(this.busy)return;this.busy=true;this.error='';try{const r=await this.request('POST','/workspaces/'+this.workspaceId+'/invitations',{email:this.inviteEmail});this.inviteLink=r.inviteLink||'';this.inviteEmail='';await this.loadMembers();this.success='Đã tạo lời mời'}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async changeInvite(i:any,resend:boolean){this.busy=true;try{const r=await this.request(resend?'POST':'DELETE','/workspaces/'+this.workspaceId+'/invitations/'+i.id+(resend?'/resend':''));this.inviteLink=r?.inviteLink||'';await this.loadMembers()}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  async respond(accept:boolean){if(this.busy)return;this.busy=true;this.error='';try{const r=await this.request('POST','/invitations/'+(accept?'accept':'decline'),{token:this.token});if(accept){localStorage.setItem('hanare_workspace',r.workspaceId);this.go('/workspaces/'+r.workspaceId+'/members')}else{this.go('/workspaces');this.success='Đã từ chối lời mời'}}catch(e){this.fail(e)}finally{this.busy=false;this.cd.detectChanges()}}
  loginForInvite(){sessionStorage.setItem('returnUrl',location.pathname+location.search);this.go('/login')}
  logout(){localStorage.removeItem('hanare_token');this.go('/login')}
  get unreadCount(){return this.notifications.filter(n=>!n.readAt).length}
  async loadNotifications(){try{const result=await this.request('GET',`/workspaces/${this.workspaceId}/notifications`);this.notifications=Array.isArray(result)?result:(result?.items||[])}catch{this.notifications=[]}}
  openNotification(n:any){let payload:any={};try{payload=typeof n.payload==='string'?JSON.parse(n.payload):n.payload||{}}catch{}this.notificationOpen=false;if(payload.postId){location.href='/support-workspace?postId='+encodeURIComponent(payload.postId)}else if(payload.taskId){location.href='/my-tasks?taskId='+encodeURIComponent(payload.taskId)}this.cd.detectChanges()}
  async readNotification(n:any){try{await this.request('POST',`/workspaces/${this.workspaceId}/notifications/${n.id}/read`,{});n.readAt=new Date().toISOString()}catch(e){this.fail(e)}this.cd.detectChanges()}
}
