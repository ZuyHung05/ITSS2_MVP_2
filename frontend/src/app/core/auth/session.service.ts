import { Injectable } from '@angular/core';

@Injectable({providedIn:'root'})
export class SessionService {
  get token(){return localStorage.getItem('hanare_token')}
  get authenticated(){return !!this.token}
  save(token:string){localStorage.setItem('hanare_token',token)}
  clear(){localStorage.removeItem('hanare_token')}
}
