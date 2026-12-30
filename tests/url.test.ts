import {describe,expect,it} from 'vitest'
import fixtures from './urls.json'
import {inspect,preview,maxLength,maxFields} from '../src/url'
function read(s:string){
 const data=inspect(s)
 if('error' in data)throw new Error(data.error)
 return data
}
describe('URL inspection',()=>{
 for(const [i,t] of fixtures.entries())it('reference '+(i+1),()=>{
  const data=inspect(t.input)
  if('error' in data){expect(t.expected).toBeNull();return}
  expect(preview(data,new Set())).toBe(t.input)
  expect(preview(data,new Set(data.rows.flatMap((r,n)=>r.key==='utm_source'?[n]:[])))).toBe(t.expected)
 })
 it('retains the exact representation and removes only selected occurrences',()=>{
  const data=read('HTTP://ExAmple.org:80/a/../x?utm_source=A&utm_source=B&v=%2F+%7e&q=1=2#')
  expect([data.host,data.port,data.path,data.fragment]).toEqual(['example.org','80','/a/../x','#'])
  expect(preview(data,new Set([0,2,3]))).toBe('HTTP://ExAmple.org:80/a/../x?utm_source=B&v=%2F+%7e&q=1=2#')
 })
 for(const [s,reason] of [['','empty'],['https://@example.org','credentials'],['https://a:b@example.org','credentials'],['javascript:void(0)','scheme'],['https:///a','invalid'],['https://a:70000','invalid'],['https://a/\u202e','characters'],['https://a\t.org','characters'],['https://a\\b','characters'],['x'.repeat(maxLength+1),'long'],['https://a/?'+'x&'.repeat(maxFields),'limit']])it('rejects '+reason,()=>expect(inspect(s)).toEqual({error:reason}))
 for (const key of ['signature','%73ig','X-Amz-Signature','access_token','expires','user[token]','code','apiKey','sig%ZZ','%2573ig',';',''])it('locks sensitive or ambiguous query '+key,()=>{
  const data=read('https://example.org/?utm_medium=x&'+key+'=fake')
  expect(data.lock).toBeTruthy()
  expect(preview(data,new Set([0]))).toBe(data.source)
 })
 it('does not silently normalize an empty query or treat a fragment as query',()=>{
  for(const s of ['https://[::1]:8000/?#x','https://example.org/#?utm_source=yes','https://example.org?','https://example.org?utm_custom=1&ref=1'])
    expect(preview(read(s),new Set([0]))).toBe(s)
 })
 it('reports the host used by the browser separately',()=>{
  const data=read('https://caffè.example:443/a?utm_source=x#foto')
  expect(data.host).toMatch(/^xn--/)
  expect(preview(data,new Set([0]))).toBe('https://caffè.example:443/a#foto')
 })
})
for(const hash of ['#access_token=DEMO','#x=1&%73ig=DEMO','#/step?token=DEMO']){
 it('recognizes a credential-like fragment '+hash,()=>{
  const data=read('https://example.org/?utm_source=demo'+hash)
  expect(data.lock).toBe('signed')
  expect(preview(data,new Set([0]))).toBe(data.source)
 })
}
