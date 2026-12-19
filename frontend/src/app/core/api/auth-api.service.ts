import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-base-url';

@Injectable({providedIn:'root'})
export class AuthApiService {
  constructor(private api:ApiClient,private http:HttpClient) {}
  me(){return this.api.request('GET','/auth/me')}
  register(email:string,password:string,displayName:string){return this.api.request('POST','/auth/register',{email,password,displayName})}
  login(email:string,password:string){return this.api.request('POST','/auth/login',{email,password})}
  demoAccounts(session:string){return firstValueFrom(this.http.get<any>(API_BASE_URL+'/api/demo/accounts',{headers:session?{'X-Demo-Session':session}:{}}))}
  demoLogin(accountKey:string){return firstValueFrom(this.http.post<any>(API_BASE_URL+'/api/demo/login',{accountKey}))}
  demoSession(code:string){return firstValueFrom(this.http.post<any>(API_BASE_URL+'/api/demo/session',{code}))}
  demoReset(session:string,key:string){return firstValueFrom(this.http.post<any>(API_BASE_URL+'/api/demo/reset',{}, {headers:{'X-Demo-Session':session,'Idempotency-Key':key}}))}
}
