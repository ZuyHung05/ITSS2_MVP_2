import '@angular/compiler';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SessionService } from './session.service';

function storage():Storage {
 const values=new Map<string,string>();
 return {get length(){return values.size},clear(){values.clear()},getItem(key){return values.get(key)??null},setItem(key,value){values.set(key,String(value))},removeItem(key){values.delete(key)},key(index){return [...values.keys()][index]??null}};
}
describe('phiên bản mẫu theo cửa sổ',()=>{
 afterEach(()=>vi.unstubAllGlobals());
 it('giữ danh tính và đăng xuất độc lập giữa hai cửa sổ',()=>{
  const shared=storage(),first=storage(),second=storage();vi.stubGlobal('localStorage',shared);vi.stubGlobal('sessionStorage',first);
  const session=new SessionService();session.saveDemo('minh','nhom','luot');
  vi.stubGlobal('sessionStorage',second);session.saveDemo('lan','nhom','luot');expect(session.token).toBe('lan');session.clear();expect(session.token).toBeNull();
  vi.stubGlobal('sessionStorage',first);expect(session.token).toBe('minh');expect(session.workspace).toBe('nhom');
 });
});
