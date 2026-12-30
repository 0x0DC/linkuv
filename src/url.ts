// Parse authority according to the browser. Edit only exact spans of the input.
export const maxLength = 16384
export const maxFields = 200
export const fields = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id'] as const
const sensitive = /(?:^|[-_.\[\]])(?:sig(?:nature)?|hmac|token|key|auth|secret|password|expires|jwt|ticket|code|policy|credential|session|sso|hash)(?:$|[-_.\[\]])/i
const invisible = /[\u0000-\u0020\u007f-\u009f\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\\]/
function decoded(key:string){
  try { return decodeURIComponent(key.replaceAll('+',' ')) }
  catch { return null }
}
function looksSensitive(key:string|null){
  return !!key && (sensitive.test(key)||/^(accesskey|apikey|sessionid|authorization|access_token|x-amz-.+|x-goog-.+)$/i.test(key))
}
function fragmentHasCredential(fragment:string) {
  // Fragments may carry fields even when the query looks ordinary.
  return fragment.slice(1).split(/[&;?#]/).some(part=>{
    const separator=part.indexOf('=')
    return separator>0 && looksSensitive(decoded(part.slice(0,separator)))
  })
}
export type Failure = 'empty'|'long'|'scheme'|'invalid'|'credentials'|'characters'|'limit'
export type Field = {raw:string, key:string, value:string|null, campaign:boolean}
export type Result = {error:Failure} | URLData
export type URLData = {
  source:string, base:string, protocol:string, host:string, port:string,
  path:string, fragment:string, rows:Field[], lock:'signed'|'ambiguous'|null,
  hasQuery:boolean
}
export function inspect(source:string):Result{
  if(!source) return {error:'empty'}
  if(source.length>maxLength) return {error:'long'}
  if(!/^https?:\/\//i.test(source)) return {error:'scheme'}
  if(invisible.test(source)||source.trim()!==source) return {error:'characters'}
  const authority=/^https?:\/\/([^/?#]+)/i.exec(source)
  if(!authority || authority[1].endsWith(':'))return {error:'invalid'}
  if(authority[1].includes('@'))return {error:'credentials'}
  let u:URL
  try {u=new URL(source)}catch{return {error:'invalid'}}
  if(!u.hostname)return {error:'invalid'}
  const hash=source.indexOf('#')
  const fragment=hash<0?'':source.slice(hash)
  const head=hash<0?source:source.slice(0,hash)
  const q=head.indexOf('?')
  const base=q<0?head:head.slice(0,q)
  const query=q<0?'':head.slice(q+1)
  const pairs=query===''?[]:query.split('&')
  if(pairs.length>maxFields)return {error:'limit'}
  let signed=fragmentHasCredential(fragment), ambiguous=/[;?]|%(?![\da-f]{2})/i.test(query)
  const rows=pairs.map(raw=>{
    const separator=raw.indexOf('=')
    const key=separator<0?raw:raw.slice(0,separator)
    const value=separator<0?null:raw.slice(separator+1)
    const label=decoded(key)
    if(!label||/[&=;?%]/.test(label)||invisible.test(label))ambiguous=true
    if(looksSensitive(label))signed=true
    return {raw,key,value,campaign:fields.some(name=>name===key)&&value!==null}
  })
  return {source,base,fragment,rows,protocol:u.protocol.slice(0,-1),
    host:u.hostname,port:authority[1].match(/:(\d+)$/)?.[1]??'',
    path:base.slice(authority[0].length), hasQuery:q>=0,
    lock:signed?'signed':ambiguous?'ambiguous':null}
}
// A query may contain duplicates. A choice refers to one occurrence only.
export function preview(data:URLData, removed:ReadonlySet<number>){
  if(data.lock || !removed.size) return data.source
  const retained=data.rows.filter((row,i)=>!row.campaign||!removed.has(i))
  if(retained.length===data.rows.length)return data.source
  return data.base+(retained.length?'?'+retained.map(row=>row.raw).join('&'):'')+data.fragment
}
