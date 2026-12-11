import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Page<T> { items:T[];total:number;page:number;size:number }

@Injectable({providedIn:'root'})
export class Phase2ApiService {
  constructor(private http:HttpClient) {}

  async listAll<T>(url:string,headers:Record<string,string>):Promise<T[]> {
    const items:T[]=[];
    for(let page=0;;page++){
      const separator=url.includes('?')?'&':'?';
      const result=await firstValueFrom(this.http.get<Page<T>>(`${url}${separator}page=${page}&size=100`,{headers}));
      items.push(...result.items);
      if(items.length>=result.total||result.items.length===0)return items;
    }
  }
}
