import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AppPageView } from '../../shared/layout/app-page-view';
import { SlackSettingsComponent } from './slack-settings.component';

@Component({selector:'app-members',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule,SlackSettingsComponent],templateUrl:'./members.component.html',styleUrl:'../../shared/layout/app.component.less'})
export class MembersComponent extends AppPageView {
 @Input({required:true}) override vm:any = null;
 get week6(){return this.workspaceId==='26000000-0000-4000-8000-000000000001'}
}
