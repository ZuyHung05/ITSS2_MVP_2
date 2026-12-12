import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';

@Injectable({providedIn:'root'})
export class WorkspacesApiService {
  constructor(private api:ApiClient) {}
  list(){return this.api.request<any[]>('GET','/workspaces')}
  create(name:string){return this.api.request('POST','/workspaces',{name})}
  members(id:string){return this.api.request<any[]>('GET','/workspaces/'+id+'/members')}
}
