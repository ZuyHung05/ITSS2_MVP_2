import '@angular/compiler';
import { HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { idempotencyInterceptor } from './idempotency.interceptor';

describe('Phase 2 idempotency interceptor',()=>{
  it('adds keys to new task and support writes without changing quick login',async()=>{
    for(const path of ['/api/tasks/123/submit','/api/support-requests/123/claim']) {
      let key='';
      await firstValueFrom(idempotencyInterceptor(new HttpRequest('POST',path,{}),request=>{
        key=request.headers.get('Idempotency-Key')||'';return of(new HttpResponse({status:200}));
      }));
      expect(key).toBeTruthy();
    }
    let loginKey:string|null='unexpected';
    await firstValueFrom(idempotencyInterceptor(new HttpRequest('POST','/api/demo/login',{}),request=>{
      loginKey=request.headers.get('Idempotency-Key');return of(new HttpResponse({status:200}));
    }));
    expect(loginKey).toBeNull();
  });
  it('reuses a key after failure and renews it after success',async()=>{
    const url=`http://127.0.0.1:8080/api/workspaces/${crypto.randomUUID()}/modules`;
    const request=new HttpRequest('POST',url,{title:'Test module'});
    const keys:string[]=[];
    const failed=(outgoing:HttpRequest<unknown>)=>{
      keys.push(outgoing.headers.get('Idempotency-Key')||'');
      return throwError(()=>new Error('network'));
    };
    await expect(firstValueFrom(idempotencyInterceptor(request,failed))).rejects.toThrow('network');
    await expect(firstValueFrom(idempotencyInterceptor(request,failed))).rejects.toThrow('network');
    const success=(outgoing:HttpRequest<unknown>)=>{
      keys.push(outgoing.headers.get('Idempotency-Key')||'');
      return of(new HttpResponse({status:201,body:{id:'created'}}));
    };
    await firstValueFrom(idempotencyInterceptor(request,success));
    await firstValueFrom(idempotencyInterceptor(request,success));
    expect(keys[0]).toBeTruthy();
    expect(keys[0]).toBe(keys[1]);
    expect(keys[1]).toBe(keys[2]);
    expect(keys[3]).not.toBe(keys[2]);
  });
});
