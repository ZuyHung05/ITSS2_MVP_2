import { ContributionsApiService } from '../../core/api/contributions-api.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({selector:'app-contributions',standalone:true,imports:[CommonModule,FormsModule,NzModalModule,NzButtonModule],templateUrl:'./contributions.component.html',styleUrl:'../../shared/layout/support-contributions.less'})
export class ContributionsComponent implements OnChanges {
  @Input() workspaceId=''; @Input() lead=false; @Input() userId='';
  readonly view:string='contributions'; summary:any=null; history:any[]=[]; historyTotal=0; timeline:any[]=[];
  historyDirection=''; historyQuery=''; historyPage=0; size=10; loading=false; error=''; timelineOpen=false;
  constructor(private contributionsApi:ContributionsApiService,private cd:ChangeDetectorRef){}
  private url(path:string){return this.contributionsApi.url(this.workspaceId,path)}
  private opts(){return {headers:{Authorization:'Bearer '+localStorage.getItem('hanare_token')}}}
  private get(path:string){return firstValueFrom(this.contributionsApi.get<any>(this.url(path),this.opts()))}
  historyLabel(kind:string):string{return ({AWARDED:'Đã ghi điểm',RECEIVED:'Nhận thêm',TRANSFERRED:'Chuyển đi'} as Record<string,string>)[kind]||kind}
  ngOnChanges(){if(this.workspaceId)this.load()}
  async load(){this.loading=true;this.error='';try{this.summary=await this.get('/contributions/me');await this.loadHistory()}catch(e:any){this.error=e?.error?.detail||'Không tải được dữ liệu.'}finally{this.loading=false;this.cd.detectChanges()}}
  async loadHistory(){this.loading=true;this.error='';try{const params=new URLSearchParams({page:String(this.historyPage),size:String(this.size)});if(this.historyDirection)params.set('direction',this.historyDirection);if(this.historyQuery.trim())params.set('query',this.historyQuery.trim());const result=await this.get('/contributions/me/history?'+params);this.history=result.items;this.historyTotal=result.total}catch(e:any){this.error=e?.error?.detail||'Không tải được lịch sử.'}finally{this.loading=false;this.cd.detectChanges()}}
  async showTimeline(item:any){try{this.timeline=(await this.get(`/tasks/${item.taskId}/handoffs`)).items;this.timelineOpen=true}catch(e:any){this.error=e?.error?.detail||'Không mở được lịch sử.'}finally{this.cd.detectChanges()}}
  nextHistory(){if((this.historyPage+1)*this.size<this.historyTotal){this.historyPage++;this.loadHistory()}}
  previousHistory(){if(this.historyPage>0){this.historyPage--;this.loadHistory()}}
}
