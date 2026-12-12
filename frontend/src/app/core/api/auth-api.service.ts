import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';

@Injectable({providedIn:'root'})
export class AuthApiService {
  constructor(private api:ApiClient) {}
  me(){return this.api.request('GET','/auth/me')}
  register(email:string,password:string,displayName:string){return this.api.request('POST','/auth/register',{email,password,displayName})}
  login(email:string,password:string){return this.api.request('POST','/auth/login',{email,password})}
}
