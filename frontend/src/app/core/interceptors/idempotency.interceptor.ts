import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';

const pending=new Map<string,string>();

export const idempotencyInterceptor:HttpInterceptorFn=(request,next)=>{
  if(request.method!=='POST'||!(/\/api\/(workspaces|tasks|support-requests)\//.test(request.url))||request.headers.has('Idempotency-Key'))
    return next(request);
  const operation=`${request.method}|${request.urlWithParams}|${request.headers.get('Authorization')}|${JSON.stringify(request.body)}`;
  let key=pending.get(operation);
  if(!key){key=crypto.randomUUID();pending.set(operation,key)}
  return next(request.clone({setHeaders:{'Idempotency-Key':key}})).pipe(tap(event=>{
    if(event instanceof HttpResponse)pending.delete(operation);
  }));
};
