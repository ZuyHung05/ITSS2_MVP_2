import { inject } from '@angular/core';
import { demoError } from '../../shared/utils/demo-error';
import { SessionService } from '../../core/auth/session.service';
import { ContributionsApiService } from '../../core/api/contributions-api.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, Input, OnChanges, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({selector:'app-contributions',standalone:true,imports:[CommonModule,FormsModule,NzModalModule,NzButtonModule],templateUrl:'./contributions.component.html',styleUrl:'../../shared/layout/support-contributions.less'})
export class ContributionsComponent implements OnChanges, OnDestroy {
  private readonly session=inject(SessionService);
  @Input() workspaceId=''; @Input() lead=false; @Input() userId='';
  readonly view:string='contributions'; summary:any=null; history:any[]=[]; historyTotal=0; timeline:any[]=[];
  historyDirection=''; historyQuery=''; historyPage=0; size=10; loading=false; error=''; timelineOpen=false;
  constructor(private contributionsApi:ContributionsApiService,private cd:ChangeDetectorRef){}
  get week6(){return this.workspaceId==='26000000-0000-4000-8000-000000000001'}
  private groupHistory(items:any[]){const result=new Map<string,any>();for(const item of items){const previous=result.get(item.taskId);if(!previous||item.kind==='AWARDED')result.set(item.taskId,item)}return [...result.values()]}
  get demoHistory(){return this.groupHistory(this.history).slice(this.historyPage*this.size,(this.historyPage+1)*this.size)}
  demoLabel(item:any){return item.kind==='TRANSFERRED'?'Chuyển đi':item.kind==='AWARDED'?'Đã cộng điểm':item.workStatus==='SUBMITTED'?'Đang chờ duyệt':item.kind==='RECEIVED'?'Đã nhận làm giúp':'Chưa hoàn thành'}
  @HostListener('window:focus') onFocus(){if(this.week6&&this.workspaceId)this.load()}
  @HostListener('document:visibilitychange') onVisibility(){if(this.week6&&this.workspaceId&&!document.hidden)this.load()}
  private readonly refreshTimer=window.setInterval(()=>{if(this.week6&&this.workspaceId&&!document.hidden&&!this.loading)this.load()},2000);
  ngOnDestroy(){window.clearInterval(this.refreshTimer)}
  private url(path:string){return this.contributionsApi.url(this.workspaceId,path)}
  private opts(){return {headers:{Authorization:'Bearer '+this.session.token}}}
  private get(path:string){return firstValueFrom(this.contributionsApi.get<any>(this.url(path),this.opts()))}
  historyLabel(kind:string):string{return ({AWARDED:'Đã ghi điểm',RECEIVED:'Nhận thêm',TRANSFERRED:'Chuyển đi'} as Record<string,string>)[kind]||kind}
  ngOnChanges(){if(this.workspaceId)this.load()}
  async load(){this.loading=true;this.error='';try{this.summary=await this.get('/contributions/me');await this.loadHistory()}catch(e:any){this.error=this.week6?demoError(e):(e?.error?.detail||'Không tải được dữ liệu.')}finally{this.loading=false;this.cd.detectChanges()}}
  async loadHistory(){this.loading=true;this.error='';try{const params=new URLSearchParams({page:String(this.week6?0:this.historyPage),size:String(this.week6?100:this.size)});if(this.historyDirection)params.set('direction',this.historyDirection);if(this.historyQuery.trim())params.set('query',this.historyQuery.trim());const result=await this.get('/contributions/me/history?'+params);this.history=[...result.items];if(this.week6){for(let page=1;this.history.length<result.total;page++){params.set('page',String(page));const next=await this.get('/contributions/me/history?'+params);if(!next.items.length)break;this.history.push(...next.items)}this.historyTotal=this.groupHistory(this.history).length;this.historyPage=Math.min(this.historyPage,Math.max(0,Math.ceil(this.historyTotal/this.size)-1))}else this.historyTotal=result.total}catch(e:any){this.error=this.week6?demoError(e):(e?.error?.detail||'Không tải được lịch sử.')}finally{this.loading=false;this.cd.detectChanges()}}
  async showTimeline(item:any){try{this.timeline=(await this.get(`/tasks/${item.taskId}/handoffs`)).items;this.timelineOpen=true}catch(e:any){this.error=e?.error?.detail||'Không mở được lịch sử.'}finally{this.cd.detectChanges()}}
  nextHistory(){if((this.historyPage+1)*this.size<this.historyTotal){this.historyPage++;this.loadHistory()}}
  previousHistory(){if(this.historyPage>0){this.historyPage--;this.loadHistory()}}
}
