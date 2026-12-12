import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SessionService } from '../auth/session.service';
import { API_BASE_URL } from './api-base-url';

@Injectable({providedIn:'root'})
export class ApiClient {
  constructor(private http:HttpClient,private session:SessionService) {}
  request<T=any>(method:string,path:string,body?:unknown):Promise<T> {
    return this.http.request<T>(method,API_BASE_URL+'/api'+path,{headers:{Authorization:'Bearer '+this.session.token},body}).toPromise() as Promise<T>;
  }
}
