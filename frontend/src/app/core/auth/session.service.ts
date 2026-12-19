import { Injectable } from '@angular/core';

@Injectable({providedIn:'root'})
export class SessionService {
  get demo(){return sessionStorage.getItem('hanare_demo_mode')==='1'}
  get token(){return this.demo?sessionStorage.getItem('hanare_demo_token'):localStorage.getItem('hanare_token')}
  get authenticated(){return !!this.token}
  get workspace(){return this.demo?sessionStorage.getItem('hanare_demo_workspace'):localStorage.getItem('hanare_workspace')}
  setWorkspace(id:string){(this.demo?sessionStorage:localStorage).setItem(this.demo?'hanare_demo_workspace':'hanare_workspace',id)}
  save(token:string){sessionStorage.removeItem('hanare_demo_mode');sessionStorage.removeItem('hanare_demo_token');localStorage.setItem('hanare_token',token)}
  saveDemo(token:string,workspace:string,run:string,sample=''){sessionStorage.setItem('hanare_demo_mode','1');sessionStorage.setItem('hanare_demo_token',token);sessionStorage.setItem('hanare_demo_workspace',workspace);sessionStorage.setItem('hanare_demo_run',run);sessionStorage.setItem('hanare_demo_image',sample)}
  clear(){if(this.demo){sessionStorage.removeItem('hanare_demo_token');sessionStorage.removeItem('hanare_demo_workspace');sessionStorage.removeItem('hanare_demo_run')}else localStorage.removeItem('hanare_token')}
}
