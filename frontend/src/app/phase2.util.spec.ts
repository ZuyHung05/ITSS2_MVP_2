import {describe,expect,it} from 'vitest';
import {canEditResult,isReadOnlyResult,validFutureDate,validHelpFields,validPlanFields,workStatusLabel} from './phase2.util';

describe('Phase 2 member Drawer state matrix',()=>{
  it('locks SUBMITTED and DONE, including when the plan is approved',()=>{
    for(const status of ['SUBMITTED','DONE']){
      const task={planStatus:'APPROVED',workStatus:status};
      expect(isReadOnlyResult(task)).toBe(true);
      expect(canEditResult(task,false)).toBe(false);
    }
  });
  it('allows approved work and correction states only to a Member',()=>{
    for(const status of ['TODO','IN_PROGRESS','FIX_REQUIRED','UPDATE_REQUIRED']){
      expect(canEditResult({planStatus:'APPROVED',workStatus:status},false)).toBe(true);
      expect(canEditResult({planStatus:'APPROVED',workStatus:status},true)).toBe(false);
      expect(canEditResult({planStatus:'DRAFT',workStatus:status},false)).toBe(false);
    }
  });
});

describe('Dashboard status labels',()=>{
  it('keeps pending review distinct from completed work',()=>{
    expect(workStatusLabel('SUBMITTED')).toBe('Chờ TL duyệt');
    expect(workStatusLabel('DONE')).toBe('DONE');
    expect(workStatusLabel('FIX_REQUIRED')).toBe('Cần sửa');
  });
});

describe('Plan form validation',()=>{
  const plan={title:'Task',description:'Scope',expectedOutput:'Evidence',startAt:'2030-01-01T09:00',deadlineAt:'2030-01-02T09:00'};
  it('accepts an equal start and deadline and rejects a reversed range',()=>{
    expect(validPlanFields({...plan,deadlineAt:plan.startAt})).toBe(true);
    expect(validPlanFields({...plan,startAt:'2030-01-03T09:00'})).toBe(false);
  });
  it('requires meaningful text and valid dates',()=>{
    expect(validPlanFields({...plan,expectedOutput:'   '})).toBe(false);
    expect(validPlanFields({...plan,deadlineAt:'bad-date'})).toBe(false);
  });
});

describe('Help and deadline validation',()=>{
  it('requires a private reason and the requested support',()=>{
    expect(validHelpFields('Blocker','Pairing')).toBe(true);
    expect(validHelpFields('  ','Pairing')).toBe(false);
    expect(validHelpFields('Blocker',' ')).toBe(false);
  });
  it('rejects invalid or elapsed deadlines',()=>{
    const now=Date.parse('2030-01-01T00:00:00Z');
    expect(validFutureDate('2030-01-02T00:00:00Z',now)).toBe(true);
    expect(validFutureDate('2030-01-01T00:00:00Z',now)).toBe(false);
    expect(validFutureDate('bad-date',now)).toBe(false);
  });
});
