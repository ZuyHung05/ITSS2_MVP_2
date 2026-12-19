/** Convert internal error codes to short messages for the demo interface. */
export function demoError(error:unknown):string {
  const e=error as {status?:number;error?:{detail?:string;message?:string}};
  const message=e?.error?.detail||e?.error?.message||'';
  const known:Record<string,string>={
    STALE_VERSION:'Dữ liệu đã thay đổi. Hãy tải lại và thử lại.',
    HANDOFF_CONFLICT:'Đã có người nhận việc này.',
    SUPPORT_POST_EXISTS:'Việc này đã được đưa lên khu hỗ trợ.',
    TASK_NOT_PUBLISHABLE:'Việc này không thể đưa lên khu hỗ trợ.',
    TASK_NOT_OVERDUE:'Chỉ đưa việc quá hạn lên khu hỗ trợ.',
    TASK_NOT_FOUND:'Không tìm thấy việc. Có thể lượt mẫu đã được đặt lại.',
    NEXT_DEADLINE_REQUIRED:'Chọn hạn xử lý tiếp trong tương lai.',
    CHECKPOINT_NOT_AVAILABLE:'Không có kỳ đang mở phù hợp.',
    INVALID_INPUT:'Thông tin chưa hợp lệ. Hãy kiểm tra lại.',
  };
  if(known[message])return known[message];
  if(message && /[À-ỹĐđ]/u.test(message))return message;
  if(e?.status===401)return 'Phiên mẫu đã hết hạn. Hãy vào lại.';
  if(e?.status===403)return 'Bạn không có quyền thực hiện thao tác này.';
  if(e?.status===404)return 'Không tìm thấy dữ liệu. Có thể lượt mẫu đã được đặt lại.';
  if(e?.status===409)return 'Dữ liệu đã thay đổi. Hãy tải lại và thử lại.';
  return 'Có lỗi xảy ra. Hãy thử lại.';
}
