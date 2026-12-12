import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WorkspaceDomainApi } from './workspace-domain-api';

@Injectable({providedIn:'root'})
export class ContributionsApiService extends WorkspaceDomainApi { constructor(http:HttpClient){super(http)} }
