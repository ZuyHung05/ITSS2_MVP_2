import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { DashboardPageView } from '../dashboard-page-view';

@Component({selector:'app-dashboard-dialogs',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule,NzDrawerModule,NzIconModule],templateUrl:'./dashboard-dialogs.component.html',styleUrl:'../team-dashboard.component.less'})
export class DashboardDialogsComponent extends DashboardPageView {
 @Input({required:true}) override vm:any = null;
 get detailDrawerWidth(){return window.innerWidth<=700?'100vw':'500px'}
}
