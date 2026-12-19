import {describe,expect,it} from 'vitest';
import {demoError} from './demo-error';

describe('Thông báo lỗi bản mẫu',()=>{
 it('giải thích xung đột và không đưa mã máy chủ ra giao diện',()=>{
  expect(demoError({status:409,error:{detail:'STALE_VERSION'}})).toContain('Dữ liệu đã thay đổi');
  expect(demoError({status:500,error:{detail:'INTERNAL_ERROR'}})).toBe('Có lỗi xảy ra. Hãy thử lại.');
  expect(demoError({status:503,error:{message:'Service unavailable'}})).toBe('Có lỗi xảy ra. Hãy thử lại.');
 });
});
