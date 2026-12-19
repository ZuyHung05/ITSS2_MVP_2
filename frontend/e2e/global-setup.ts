import type { FullConfig } from '@playwright/test';
export default async function setup(_config:FullConfig){
 if(!process.env.DEMO_SESSION_CODE)return;
 const base=(process.env.PLAYWRIGHT_API_BASE_URL||'http://127.0.0.1:8080').replace(/\/$/,'');
 const response=await fetch(base+'/api/demo/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:process.env.DEMO_SESSION_CODE})});
 if(!response.ok)throw new Error('Không cấp được phiên kiểm thử bản mẫu');
 process.env.DEMO_SESSION_TOKEN=(await response.json()).sessionToken;
}
