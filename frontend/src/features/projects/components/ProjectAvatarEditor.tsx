import {useState} from 'react';
import {authenticatedAccessToken} from '../../auth';
import {requestForm} from '../../../shared/api/client';
import {loadProjects} from '../model/project.store';
import {useWorkspace} from '../../workspace';
export function ProjectAvatarEditor({project,version}:{project:string;version:number}) {
  const workspace=useWorkspace();const [pending,setPending]=useState(false);const [message,setMessage]=useState('');
  async function upload(file:File){if(pending||!workspace.userId)return;setPending(true);setMessage('');try{const token=await authenticatedAccessToken(workspace.userId);const body=new FormData();body.set('version',String(version));body.set('file',file);await requestForm(`/api/work/projects/${project}/avatar`,body,token);await loadProjects(workspace.userId);await workspace.refresh();setMessage('Đã lưu ảnh đại diện dự án.');}catch(error){setMessage(error instanceof Error?error.message:'Không thể lưu ảnh.');}finally{setPending(false);}}
  return <div className="space-y-3 rounded-2xl border border-line bg-surface p-5"><label className="grid gap-2 text-sm font-medium">Ảnh đại diện dự án (PNG/JPG, tối đa 5 MiB)<input type="file" accept=".png,.jpg,.jpeg" disabled={pending} onChange={event=>{const file=event.target.files?.[0];if(file)void upload(file);event.target.value='';}}/></label><p role="status" className="text-sm text-muted">{pending?'Đang lưu ảnh…':message}</p></div>;
}
