import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';

@Injectable({providedIn:'root'})
export class NotificationsApiService {
  constructor(private api:ApiClient) {}
  list(workspaceId:string){return this.api.request('GET',`/workspaces/${workspaceId}/notifications`)}
  read(workspaceId:string,id:string){return this.api.request('POST',`/workspaces/${workspaceId}/notifications/${id}/read`,{})}
  settings(workspaceId:string){return this.api.request<any>('GET',`/workspaces/${workspaceId}/notifications/settings`)}
  saveSettings(workspaceId:string,body:any){return this.api.request<any>('PUT',`/workspaces/${workspaceId}/notifications/settings`,body)}
  testSlack(workspaceId:string){return this.api.request('POST',`/workspaces/${workspaceId}/notifications/test`,{})}
  scanDeadlines(workspaceId:string,forceResend:boolean){return this.api.request('POST',`/workspaces/${workspaceId}/notifications/check-deadlines`,{forceResend})}
}
