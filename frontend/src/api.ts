import type {Player, CaseData} from './types'
const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
let token = ''
export function setToken(value:string){token=value}
async function request<T>(path:string, options:RequestInit={}):Promise<T>{
 const response=await fetch(`${API}${path}`,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} : {}),...options.headers}})
 const data=await response.json().catch(()=>({detail:'Unexpected server response'}))
 if(!response.ok) throw new Error(data.detail || 'Request failed')
 return data as T
}
export async function login():Promise<Player>{
 const tg=window.Telegram?.WebApp
 if(tg?.initData){
  const data=await request<{access_token:string;player:Player}>('/api/auth/telegram',{method:'POST',body:JSON.stringify({init_data:tg.initData})})
  setToken(data.access_token); return data.player
 }
 const data=await request<{access_token:string;player:Player}>('/api/auth/demo',{method:'POST'})
 setToken(data.access_token); return data.player
}
export const getCase=(id:string)=>request<CaseData>(`/api/cases/${id}`)
export const startCase=(id:string)=>request<{status:string;collected_evidence:string[]}>(`/api/cases/${id}/start`,{method:'POST'})
export const collectEvidence=(caseId:string,evidenceId:string)=>request<{collected_evidence:string[]}>(`/api/cases/${caseId}/evidence/${evidenceId}`,{method:'POST'})
export const submitCase=(id:string,answer:{culprit_id:string;motive_id:string;evidence_ids:string[]})=>request<any>(`/api/cases/${id}/submit`,{method:'POST',body:JSON.stringify(answer)})
export const getProfile=()=>request<Player>('/api/profile')

export type ArchiveItem = {
  id: string
  title: { uk: string; en: string }
  subtitle: { uk: string; en: string }
  completed_at: string
  score: number
  rewards: {
    xp: number
    coins: number
    reputation: number
  }
}

export const getArchive = () => request<ArchiveItem[]>('/api/archive')
