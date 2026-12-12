import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { TaskPageView } from '../task-page-view';

@Component({selector:'app-task-dialogs',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzIconModule,NzModalModule],templateUrl:'./task-dialogs.component.html',styleUrl:'../my-tasks/my-tasks.component.less'})
export class TaskDialogsComponent extends TaskPageView { @Input({required:true}) override vm:any = null; }
