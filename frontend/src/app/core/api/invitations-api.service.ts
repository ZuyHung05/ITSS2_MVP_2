import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';

@Injectable({providedIn:'root'})
export class InvitationsApiService {
  constructor(private api:ApiClient) {}
  preview(token:string){return this.api.request('GET','/invitations/preview?token='+encodeURIComponent(token))}
  list(workspaceId:string){return this.api.request<any[]>('GET','/workspaces/'+workspaceId+'/invitations')}
  invite(workspaceId:string,email:string){return this.api.request('POST','/workspaces/'+workspaceId+'/invitations',{email})}
  change(workspaceId:string,id:string,resend:boolean){return this.api.request(resend?'POST':'DELETE','/workspaces/'+workspaceId+'/invitations/'+id+(resend?'/resend':''))}
  respond(accept:boolean,token:string){return this.api.request('POST','/invitations/'+(accept?'accept':'decline'),{token})}
}
