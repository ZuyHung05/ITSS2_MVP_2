import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AppPageView } from '../../../shared/layout/app-page-view';

@Component({selector:'app-register-page',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule],templateUrl:'./register-page.component.html',styleUrl:'../../../shared/layout/app.component.less'})
export class RegisterPageComponent extends AppPageView { @Input({required:true}) override vm:any = null; }
