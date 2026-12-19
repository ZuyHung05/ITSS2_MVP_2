import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { SessionService } from '../auth/session.service';
import { API_BASE_URL } from './api-base-url';

export abstract class WorkspaceDomainApi {
  protected session=inject(SessionService);
  constructor(protected http:HttpClient) {}
  url(workspaceId:string,path:string){return `${API_BASE_URL}/api/workspaces/${workspaceId}${path}`}
  globalUrl(path:string){return `${API_BASE_URL}/api${path}`}
  image(path:string){return this.http.get(`${API_BASE_URL}${path}`,{headers:{Authorization:`Bearer ${this.session.token}`},responseType:'blob'})}
  options(){return {headers:{Authorization:`Bearer ${this.session.token}`}}}
  get<T>(url:string,options?:{headers?:Record<string,string>}):Observable<T>{return this.http.get<T>(url,options)}
  post<T=any>(url:string,body:any,options?:{headers?:Record<string,string>}):Observable<T>{return this.http.post<T>(url,body,options)}
  put<T=any>(url:string,body:any,options?:{headers?:Record<string,string>}):Observable<T>{return this.http.put<T>(url,body,options)}
  patch<T=any>(url:string,body:any,options?:{headers?:Record<string,string>}):Observable<T>{return this.http.patch<T>(url,body,options)}
}
