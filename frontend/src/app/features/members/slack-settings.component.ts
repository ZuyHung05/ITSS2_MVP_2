import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NotificationsApiService } from '../../core/api/notifications-api.service';

@Component({
  selector: 'app-slack-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, NzButtonModule],
  templateUrl: './slack-settings.component.html',
  styles: [`
    :host { display:block; margin-top:20px }
    .slack-card { background:#fff; border:1px solid #e8e8e8; border-radius:6px; padding:20px }
    .fields { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; margin:16px 0 }
    label { display:grid; gap:6px; color:#595959 }
    .fields label:first-child,.actions label { display:flex; align-items:center; gap:8px }
    .fields label:first-child input { width:16px; height:16px }
    input[type=text] { width:100%; border:1px solid #d9d9d9; border-radius:4px; padding:8px }
    .member { display:grid; grid-template-columns:minmax(120px,1fr) minmax(140px,220px); gap:12px; align-items:center; padding:10px 0; border-bottom:1px solid #f0f0f0 }
    .actions { display:flex; flex-wrap:wrap; gap:10px; margin:16px 0; align-items:center }
    .logs { overflow:auto }
    table { width:100%; border-collapse:collapse }
    th,td { padding:10px; text-align:left; border-bottom:1px solid #f0f0f0; white-space:nowrap }
    th { background:#fafafa }
    .state { display:inline-block; border-radius:4px; padding:2px 7px; background:#f5f7fa; color:#595959 }
    .state.sent { background:#e9f7ef; color:#18794e }
    .state.failed,.state.unknown { background:#fff1f0; color:#b42318 }
    .state.skipped { background:#fff7e6; color:#995c00 }
    .demo { background:#edf7ff; color:#0b75c4; border-radius:4px; padding:2px 6px }
    .error { color:#b42318 }
    @media(max-width:600px) { .member { grid-template-columns:1fr } }
  `]
})
export class SlackSettingsComponent implements OnChanges {
  @Input({required:true}) workspaceId = '';
  settings:any = null;
  busy=false;
  forceResend=false;
  result='';
  error='';
  constructor(private api:NotificationsApiService,private cd:ChangeDetectorRef) {}
  async ngOnChanges() { this.settings=null;this.forceResend=false;this.result=''; if(this.workspaceId) await this.reload(); }
  async reload() { const id=this.workspaceId;try { const value=await this.api.settings(id);if(id===this.workspaceId)this.settings=value; } catch(e:any) { this.error=e?.error?.detail||'Không tải được cấu hình Slack'; } finally { this.cd.detectChanges(); } }
  async save() { await this.action(async()=>{this.settings=await this.api.saveSettings(this.workspaceId,this.settings);this.result='Đã lưu cấu hình Slack';}); }
  async test() { await this.action(async()=>{const r:any=await this.api.testSlack(this.workspaceId);this.result='Tin test: '+r.status;await this.reload();}); }
  async scan() {
    const force=this.forceResend;
    await this.action(async()=>{
      const r:any=await this.api.scanDeadlines(this.workspaceId,force);
      this.result=`Đã gửi ${r.sent}, trùng ${r.duplicates}, bỏ qua ${r.skipped}, lỗi ${r.failed}, chưa rõ ${r.unknown}`;
      this.forceResend=false;
      await this.reload();
    });
  }
  stateClass(status:string){return (status||'').toLowerCase()}
  private async action(work:()=>Promise<void>) { if(this.busy)return;this.busy=true;this.error='';try{await work();}catch(e:any){this.error=e?.error?.detail||'Thao tác Slack chưa thành công';}finally{this.busy=false;this.cd.detectChanges();} }
}
