import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { TaskPageView } from '../task-page-view';

@Component({selector:'app-task-drawer',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzIconModule,NzDrawerModule],templateUrl:'./task-drawer.component.html',styleUrl:'../my-tasks/my-tasks.component.less'})
export class TaskDrawerComponent extends TaskPageView { @Input({required:true}) override vm:any = null; }
