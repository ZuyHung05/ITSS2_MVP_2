import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AppPageView } from '../../../shared/layout/app-page-view';
import { AuthApiService } from '../../../core/api/auth-api.service';
import { SessionService } from '../../../core/auth/session.service';

@Component({selector:'app-login-page',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule],templateUrl:'./login-page.component.html',styleUrl:'../../../shared/layout/app.component.less'})
export class LoginPageComponent extends AppPageView implements OnInit {
 @Input({required:true}) override vm:any = null;
 accounts:any[]=[];canReset=false;demoBusy=false;demoError='';demoSuccess='';demoCode='';private resetKey='';
 constructor(private api:AuthApiService,private session:SessionService,private cd:ChangeDetectorRef){super()}
 async ngOnInit(){try{const result=await this.api.demoAccounts(sessionStorage.getItem('hanare_demo_session')||'');this.accounts=result.accounts||[];this.canReset=!!result.canReset}catch{this.accounts=[]}finally{this.cd.detectChanges()}}
 async quickLogin(key:string){if(this.demoBusy)return;this.demoBusy=true;this.demoError='';try{const result=await this.api.demoLogin(key);this.session.saveDemo(result.accessToken,result.workspaceId,result.runId,result.sampleEvidenceImageUrl||'');const pending=sessionStorage.getItem('returnUrl')||'';let destination='/workspaces/'+result.workspaceId+'/dashboard';if(pending.startsWith('/support-workspace?')){const query=new URLSearchParams(pending.split('?')[1]);if(query.get('workspaceId')===result.workspaceId && /^[0-9a-f-]{36}$/i.test(query.get('postId')||''))destination=pending}sessionStorage.removeItem('returnUrl');this.vm.go(destination)}catch{this.demoError='Không thể vào bản mẫu. Vui lòng thử lại.'}finally{this.demoBusy=false;this.cd.detectChanges()}}
 async authorizeReset(){if(this.demoBusy)return;this.demoBusy=true;this.demoError='';try{const result=await this.api.demoSession(this.demoCode);sessionStorage.setItem('hanare_demo_session',result.sessionToken);this.demoCode='';this.canReset=true;this.demoSuccess='Đã cấp quyền đặt lại'}catch{this.demoError='Mã không hợp lệ hoặc đã hết hạn.'}finally{this.demoBusy=false;this.cd.detectChanges()}}
 async resetDemo(){if(this.demoBusy)return;this.demoBusy=true;this.demoError='';this.demoSuccess='';if(!this.resetKey)this.resetKey=crypto.randomUUID();try{await this.api.demoReset(sessionStorage.getItem('hanare_demo_session')||'',this.resetKey);this.resetKey='';if(this.session.demo)this.session.clear();this.demoSuccess='Đã về tuần 6'}catch{this.demoError='Không thể đặt lại. Vui lòng thử lại.'}finally{this.demoBusy=false;this.cd.detectChanges()}}
}
