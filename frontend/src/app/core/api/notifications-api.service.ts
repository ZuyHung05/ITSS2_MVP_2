import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';

@Injectable({providedIn:'root'})
export class NotificationsApiService {
  constructor(private api:ApiClient) {}
  list(workspaceId:string){return this.api.request('GET',`/workspaces/${workspaceId}/notifications`)}
  read(workspaceId:string,id:string){return this.api.request('POST',`/workspaces/${workspaceId}/notifications/${id}/read`,{})}
}
