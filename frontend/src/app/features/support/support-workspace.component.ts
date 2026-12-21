import { inject } from '@angular/core';
import { demoError } from '../../shared/utils/demo-error';
import { SessionService } from '../../core/auth/session.service';
import { SupportApiService } from '../../core/api/support-api.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector:'app-support-workspace',standalone:true,
  imports:[CommonModule,FormsModule,NzModalModule,NzButtonModule],
  templateUrl:'./support-workspace.component.html',styleUrl:'../../shared/layout/support-contributions.less'
})
export class SupportWorkspaceComponent implements OnChanges {
  private readonly session=inject(SessionService);
  @Input() workspaceId=''; @Input() lead=false; @Input() userId='';
  readonly view:string='support';
  posts:any[]=[]; total=0;
  selected:any=null; offers:any[]=[]; chosen:any=null;
  filter=''; difficulty=''; page=0; size=10;
  loading=false; busy=false; error='';
  confirmOpen=false; refreshOpen=false; cancelOpen=false; reopenOpen=false;
  publicDescription=''; targetDeadline=''; reason=''; private lastFocused:HTMLElement|null=null;
  private mutationRetry:{fingerprint:string;key:string}|null=null;
  get week6(){return this.workspaceId==='26000000-0000-4000-8000-000000000001'}
  statusLabel(status:string):string{return ({OPEN:this.week6?'Đang cần hỗ trợ':'Đang tìm người',ASSIGNED:'Đã có người nhận',COMPLETED:'Hoàn thành',CANCELLED:'Đã hủy'} as Record<string,string>)[status]||status}
  offerLabel(status:string):string{return ({PENDING:'Chờ TL chọn',SELECTED:'Đã chọn',NOT_SELECTED:'Không được chọn',WITHDRAWN:'Đã rút',STALE:'Phạm vi đã đổi'} as Record<string,string>)[status]||status}
  difficultyLabel(difficulty?:string):string{return difficulty?(({EASY:'Dễ',MEDIUM:this.week6?'Vừa':'Trung bình',HARD:'Khó'} as Record<string,string>)[difficulty]||difficulty):''}
  constructor(private supportApi:SupportApiService,private cd:ChangeDetectorRef){}
  private url(path:string){return this.supportApi.url(this.workspaceId,path)}
  private opts(){return {headers:{Authorization:'Bearer '+this.session.token}}}
  private async get(path:string){return firstValueFrom(this.supportApi.get<any>(this.url(path),this.opts()))}
  private async post(path:string,body:any){
    const fingerprint=path+JSON.stringify(body);
    if(this.mutationRetry?.fingerprint!==fingerprint)this.mutationRetry={fingerprint,key:crypto.randomUUID()};
    const result=await firstValueFrom(this.supportApi.post<any>(this.url(path),body,{headers:{...this.opts().headers,'Idempotency-Key':this.mutationRetry.key}}));
    this.mutationRetry=null;
    return result;
  }
  ngOnChanges(){if(this.workspaceId)this.load()}
  @HostListener('document:keydown.escape',['$event']) onEsc(event:Event){
    if((event.target as HTMLElement)?.closest('.ant-modal'))return;
    if(this.selected&&!this.confirmOpen&&!this.refreshOpen&&!this.cancelOpen&&!this.reopenOpen)this.close();
  }
  async load(){
    this.loading=true;this.error='';
    try{
        const params=new URLSearchParams({page:String(this.page),size:String(this.size)});
        if(this.filter)params.set('status',this.filter);
        if(this.difficulty)params.set('difficulty',this.difficulty);
        const result=await this.get('/support-posts?'+params);
        this.posts=result.items;this.total=result.total;
        const links=new URLSearchParams(location.search);
        const postLink=links.get('postId'),taskLink=links.get('taskId');
        if(postLink&&!this.selected)await this.open({id:postLink});
        else if(taskLink&&!this.selected){
          const linked=await this.get('/support-posts?taskId='+encodeURIComponent(taskLink)+'&size=1');
          if(linked.items.length)await this.open(linked.items[0]);
        }
    }catch(e:any){this.error=this.week6?demoError(e):(e?.error?.detail||'Không tải được dữ liệu.')}
    finally{this.loading=false;this.cd.detectChanges()}
  }
  async open(row:any){
    this.lastFocused=document.activeElement as HTMLElement;
    try{
      this.selected=await this.get('/support-posts/'+row.id);
      this.offers=[];
      if(this.lead&&!this.week6){
        this.offers=(await this.get('/support-posts/'+row.id+'/offers?size=100')).items;
      }else if(this.selected.assigneeId===this.userId && this.selected.proposedOffer){
        this.offers=[this.selected.proposedOffer];
      }
      this.publicDescription=this.selected.publicDescription;
      this.targetDeadline='';
    }catch(e:any){if(this.week6 && e?.status===404){this.selected=null;this.error='Bài hỗ trợ không còn hiệu lực.';const url=new URL(location.href);url.searchParams.delete('postId');url.searchParams.delete('taskId');history.replaceState(null,'',url.pathname+url.search)}else this.error=this.week6?demoError(e):(e?.error?.detail||'Không mở được việc.')}
    finally{this.cd.detectChanges()}
  }
  close(){
    this.selected=null;this.offers=[];
    const url=new URL(location.href);url.searchParams.delete('postId');url.searchParams.delete('taskId');
    history.replaceState(null,'',url.pathname+url.search);
    this.cd.detectChanges();this.lastFocused?.focus();
  }
  private async act(path:string,body:any){
    if(this.busy)return false;
    this.busy=true;this.error='';
    try{
      await this.post(path,body);
      const id=this.selected?.id;
      await this.load();if(id)await this.open({id});
      return true;
    }catch(e:any){this.error=e?.error?.detail||'Thao tác chưa thành công.';return false}
    finally{this.busy=false;this.cd.detectChanges()}
  }
  offer(){return this.act(`/support-posts/${this.selected.id}/offers`,{scopeRevision:this.selected.scopeRevision,expectedPostVersion:this.selected.version,confirmedScope:true})}
  async claim(){
    if(!this.selected||this.busy)return;
    const post=this.selected,body={expectedPostVersion:post.version,expectedTaskVersion:post.taskVersion,scopeRevision:post.scopeRevision};
    const fingerprint=post.id+JSON.stringify(body);
    if(this.mutationRetry?.fingerprint!==fingerprint)this.mutationRetry={fingerprint,key:crypto.randomUUID()};
    this.busy=true;this.error='';
    try{const result=await firstValueFrom(this.supportApi.post<any>(this.supportApi.globalUrl(`/support-requests/${post.id}/claim`),body,{headers:{...this.opts().headers,'Idempotency-Key':this.mutationRetry.key}}));this.mutationRetry=null;location.href='/my-tasks?taskId='+encodeURIComponent(result.taskId)}
    catch(e:any){this.error=e?.status===409?'Đã có người nhận hoặc nội dung đã thay đổi.':demoError(e);this.selected=null;const url=new URL(location.href);url.searchParams.delete('postId');url.searchParams.delete('taskId');history.replaceState(null,'',url.pathname+url.search);const message=this.error;await this.load();this.error=message}
    finally{this.busy=false;this.cd.detectChanges()}
  }
  withdraw(){return this.act(`/support-posts/${this.selected.id}/offers/${this.selected.ownOffer.id}/withdraw`,{expectedVersion:this.selected.ownOffer.version})}
  async notSelect(offer:any){await this.act(`/support-posts/${this.selected.id}/offers/${offer.id}/not-select`,{expectedVersion:offer.version})}
  async consent(offer:any){await this.act(`/support-posts/${this.selected.id}/consents`,{kind:'HANDOFF',offerId:offer.id,scopeRevision:this.selected.scopeRevision,expectedPostVersion:this.selected.version,effectiveDeadlineAt:this.selected.targetDeadlineAt||this.selected.deadlineAt})}
  async consentReopen(){await this.act(`/support-posts/${this.selected.id}/consents`,{kind:'REOPEN',offerId:null,scopeRevision:this.selected.scopeRevision,expectedPostVersion:this.selected.version,effectiveDeadlineAt:this.selected.targetDeadlineAt||this.selected.deadlineAt})}
  async revokeConsent(offer:any){await this.act(`/support-posts/${this.selected.id}/consents/${offer.consentId}/revoke`,{expectedVersion:this.selected.version})}
  async choose(offer:any){
    if(this.selected.proposedOfferId!==offer.id){
      await this.act(`/support-posts/${this.selected.id}/propose`,{offerId:offer.id,expectedPostVersion:this.selected.version,expectedOfferVersion:offer.version});
      return;
    }
    this.chosen=offer;this.confirmOpen=true;this.cd.detectChanges();
  }
  async handoff(){
    if(!this.chosen?.consentId){this.error='Người đang phụ trách cần xác nhận bàn giao.';this.confirmOpen=false;return}
    const ok=await this.act(`/support-posts/${this.selected.id}/handoffs`,{offerId:this.chosen.id,consentId:this.chosen.consentId,expectedTaskVersion:this.selected.taskVersion,expectedPostVersion:this.selected.version,expectedOfferVersion:this.chosen.version,scopeRevision:this.selected.scopeRevision});
    if(ok){this.confirmOpen=false;this.cd.detectChanges()}
  }
  openRefresh(){this.publicDescription=this.selected.publicDescription;this.targetDeadline='';this.refreshOpen=true}
  async refresh(){
    const ok=await this.act(`/support-posts/${this.selected.id}/refresh-scope`,{expectedPostVersion:this.selected.version,expectedTaskVersion:this.selected.taskVersion,publicDescription:this.publicDescription,effectiveDeadlineAt:this.targetDeadline?new Date(this.targetDeadline).toISOString():null});
    if(ok){this.refreshOpen=false;this.cd.detectChanges()}
  }
  async cancel(){const ok=await this.act(`/support-posts/${this.selected.id}/cancel`,{expectedPostVersion:this.selected.version,reason:this.reason});if(ok){this.cancelOpen=false;this.reason='';this.cd.detectChanges()}}
  async reopen(){
    const ok=await this.act(`/support-posts/${this.selected.id}/reopen`,{consentId:this.selected.reopenConsentId,expectedPostVersion:this.selected.version,expectedTaskVersion:this.selected.taskVersion,reason:this.reason});
    if(ok){this.reopenOpen=false;this.reason='';this.cd.detectChanges()}
  }
  next(){if((this.page+1)*this.size<this.total){this.page++;this.load()}}
  previous(){if(this.page>0){this.page--;this.load()}}
}
