import {useCallback} from 'react';
import {authenticatedAccessToken} from '../../auth';
import {useRealtime} from '../../../shared/realtime/useRealtime';
export function RealtimeBridge({userId}:{userId?:string}) {
  const token=useCallback(()=>authenticatedAccessToken(userId),[userId]);const connected=useRealtime(userId,token);
  return <p role="status" className={`mb-3 text-xs ${connected?'text-muted':'text-accent'}`}>{connected?'Đã kết nối cập nhật trực tiếp':'Đang kết nối lại cập nhật trực tiếp. Thao tác lưu vẫn cần máy chủ xác nhận.'}</p>;
}
