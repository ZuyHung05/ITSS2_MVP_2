import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AppPageView } from '../../../shared/layout/app-page-view';

@Component({selector:'app-login-page',standalone:true,imports:[CommonModule,FormsModule,NzButtonModule,NzModalModule],templateUrl:'./login-page.component.html',styleUrl:'../../../shared/layout/app.component.less'})
export class LoginPageComponent extends AppPageView { @Input({required:true}) override vm:any = null; }
