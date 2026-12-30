import {inspect,preview,type Failure,type URLData} from './url'
import {icon,type Glyph} from './icons'
import './style.css'

let it = navigator.language.toLowerCase().startsWith('it')
const t=(i:string,e:string)=>it?i:e
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const dialog=document.querySelector('dialog')!
const examples=[
 'https://example.org/cerca?q=aurora&utm_source=diario&utm_medium=email#foto',
 'https://example.org:8443/catalogo?tag=a&tag=b&utm_source=x&vista=1',
 'https://example.org/documento?utm_source=esempio&signature=DEMO'
]
let data:URLData|null=null
let failure:Failure|null=null
const choices=new Set<number>()
let sample=0
let generation=0
let lastButton:HTMLElement|null=null

function errorText(error:Failure){
 return ({
  empty:t('Inserisci un indirizzo per iniziare.','Enter a URL to begin.'),
  scheme:t('Usa un indirizzo completo che inizi con https:// o http://.','Use a full URL starting with https:// or http://.'),
  long:t('L’indirizzo supera 16.384 unità UTF-16. Non è stato abbreviato.','URL exceeds 16,384 UTF-16 units. It has not been shortened.'),
  credentials:t('Rimuovi le credenziali dall’indirizzo prima di continuare.','Remove credentials from the URL before continuing.'),
  characters:t('Controlla spazi, ritorni a capo, barre inverse o caratteri invisibili.','Check for spaces, line breaks, backslashes or invisible characters.'),
  invalid:t('Indirizzo incompleto o non valido. Controlla host e porta.','Incomplete or invalid address. Check the host and port.'),
  limit:t('Troppi campi. Il limite è 200 per indirizzo.','Too many fields. The limit is 200 per address.')
 })[error]
}
const reason=()=>({
 utm_source:t('Origine della visita','Campaign source'),
 utm_medium:t('Canale della campagna','Campaign medium'),
 utm_id:t('Identificativo campagna','Campaign identifier'),
 utm_content:t('Variante del contenuto','Content variant'),
 utm_term:t('Termine della campagna','Campaign term'),
 utm_campaign:t('Nome della campagna','Campaign name')
})
function mount(input:string){
 document.documentElement.lang=it?'it':'en'
 el('app').innerHTML=`<header><div class="wrap bar">
 <button id="suite" aria-haspopup="dialog"><span class="badge">${icon('link',24)}</span><span>Link<b>UV</b><small>UV Suite ${icon('down',12)}</small></span></button>
 <div class="top-actions">
 <button id="privacy" aria-haspopup="dialog">${icon('shield')} Privacy</button>
 <button id="language" aria-label="${t('EN · Cambia lingua in inglese','IT · Change language to Italian')}">${icon('globe')} ${t('EN','IT')}</button>
 </div></div></header>
 <main class="wrap">
 <section class="intro"><h1>${t('Cosa contiene il tuo link?','What’s in your link?')}</h1>
 <p>${t('Esamina l’indirizzo e scegli cosa togliere dalla copia, senza aprire il sito.','Inspect the address and choose what to leave out without visiting the site.')}</p></section>
 <div class="editor">
  <div class="bar"><label for="url">${t('Indirizzo originale','Original URL')}</label>
  <div class="tools"><button id="example">${icon('flask',16)}${t('Esempi','Examples')}</button><button id="reset">${icon('trash',16)}${t('Azzera','Clear')}</button></div></div>
  <div class="entry"><textarea id="url" rows="2" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" inputmode="url" placeholder="https://example.org/…" aria-describedby="hint"></textarea>
  <button class="primary" id="inspect">${icon('scan')}${t('Analizza','Inspect')}</button></div>
  <div class="sub"><span id="hint"></span><span id="short">⌘ / Ctrl + Enter</span></div>
 </div>
 <div id="feedback" role="status"></div>
 <div id="output" hidden>
 <section class="parts"><h2 class="sr">${t('Parti del link','Link components')}</h2><dl></dl></section>
 <div class="grid">
  <section class="card fields"><div class="bar"><h2>${t('Parametri','Parameters')} <span class="count" id="count"></span></h2>
  <button id="undo">${icon('restore',16)}${t('Ripristina','Restore')}</button></div>
  <p id="reason"></p>
  <div id="rows"></div>
  </section>
  <section class="card compare">
  <div class="bar"><h2>${t('Anteprima della copia','Copy preview')}</h2>${icon('compare',19)}</div>
  <p id="summary" aria-live="polite"></p>
  <div class="result"><code id="copytext" dir="ltr" tabindex="0"></code></div>
  <div class="actions"><button id="copy" class="primary">${icon('copy')}${t('Copia link','Copy URL')}</button><span id="copied" role="status"></span></div>
  <p class="limit">${icon('info',16)}<span>${t('Il link modificato potrebbe comportarsi diversamente. LinkUV non verifica la destinazione.','Edits may change how the link works. LinkUV does not check the destination.')}</span></p>
  </section>
 </div></div>
 </main>
 <footer class="wrap bar"><span>${icon('lock',15)}${t('Analisi sul dispositivo','On-device inspection')}</span>
 <button id="about">${t('Come funziona','How it works')} ${icon('info',16)}</button></footer>`
 const area=el<HTMLTextAreaElement>('url')
 area.value=input
 area.oninput=()=>{sample=-1;forget();draw()}
 area.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();analyze()}}
 el('inspect').onclick=analyze
 el('reset').onclick=()=>{clear();el('url').focus()}
 el('example').onclick=()=>open('example')
 el('undo').onclick=()=>{choices.clear();draw();el('rows').querySelector('input')?.focus()}
 el('copy').onclick=copy
 el('language').onclick=()=>{it=!it;generation++;mount(area.value);el('language').focus()}
 el('suite').onclick=()=>open('suite')
 el('privacy').onclick=()=>open('privacy')
 el('about').onclick=()=>open('about')
 draw()
}
function forget(){data=null;failure=null;choices.clear();generation++}
function clear(){
 forget();sample=-1
 // Drop the input element as well as the visible text and its undo history.
 if(dialog.open)dialog.close()
 mount('')
}
function analyze(){
 forget()
 const result=inspect(el<HTMLTextAreaElement>('url').value)
 if('error' in result)failure=result.error
 else data=result
 draw()
}
function draw(){
 const area=el<HTMLTextAreaElement>('url')
 const box=el('feedback')
 area.setAttribute('aria-invalid',String(!!failure))
 el('hint').textContent=sample>=0?t('Esempio dimostrativo','Sample address'):t('Incolla solo indirizzi privi di dati riservati.','Omit sensitive details before pasting.')
 box.textContent=failure?errorText(failure):''
 box.className=failure?'warning':'sr'
 el('output').hidden=!data
 el('rows').replaceChildren()
 document.querySelector('dl')!.replaceChildren()
 for(const k of ['reason','summary','copytext','copied','count'])el(k).textContent=''
 if(!data)return
 const d=data
 const parts=[
  [t('Schema','Scheme'),d.protocol],
  ['Host',d.host], [t('Porta','Port'),d.port||'—'],
  [t('Percorso','Path'),d.path||'—'],[t('Frammento','Fragment'),d.fragment && d.lock==='signed'?'••••':d.fragment||'—']
 ]
 for(const [key,value] of parts){
  const cell=document.createElement('div')
  const label=document.createElement('dt'); label.textContent=key
  const body=document.createElement('dd');body.textContent=value;body.dir='ltr'
  cell.append(label,body);document.querySelector('dl')!.append(cell)
 }
 const count=d.rows.filter(r=>r.campaign).length
 box.textContent=t('Indirizzo analizzato. Parametri trovati','Address inspected. Parameters found')+' · '+d.rows.length
 el('count').textContent=String(d.rows.length)
 el('reason').className=d.lock?'warning':''
 el('reason').textContent=d.lock==='signed'
  ?t('Possibile firma o credenziale. Mantieni intatto questo indirizzo ed evita di condividerlo.','Possible signature or credential. Keep this address intact and avoid sharing it.')
  :d.lock?t('Parametri ambigui. Nessuna modifica proposta.','Ambiguous query. No edits suggested.')
  :count?t('Seleziona i campi di campagna da escludere.','Select campaign fields to exclude.')
  :d.rows.length?t('Nessun campo di campagna riconosciuto.','No recognized campaign fields.')
  :t('Questo indirizzo non contiene parametri.','There are no parameters in this URL.')
 const descriptions=reason()
 d.rows.forEach((field,i)=>{
  const change=field.campaign&&!d.lock
  const row=document.createElement(change?'label':'div')
  row.className='field'
  const description=document.createElement('span')
  const name=document.createElement('code')
  name.textContent=field.key||'∅'
  const meaning=document.createElement('small')
  meaning.textContent=change?descriptions[field.key as keyof typeof descriptions]:t('Conservato','Kept')
  const value=document.createElement('code')
  value.className='value'
  value.textContent=d.lock==='signed'?'••••':field.value===null?t('Senza valore','No value'):field.value||t('Vuoto','Empty')
  value.dir='ltr'
  const state=document.createElement('span')
  state.className='state'
  if(change){
   const cb=document.createElement('input')
   cb.type='checkbox';cb.checked=choices.has(i);cb.id='omit-'+i
   const sr=document.createElement('span');sr.className='sr';sr.textContent=t('Escludi parametro ','Exclude parameter ')+(i+1)
   cb.onchange=()=>{if(cb.checked)choices.add(i);else choices.delete(i);update()}
   state.append(sr,cb)
  }else state.innerHTML=icon('lock',16)
  description.append(name,meaning)
  row.append(state,description,value)
  el('rows').append(row)
 })
 update()
}
function update(){
 generation++
 if(!data)return
 el('copied').textContent=''
 el<HTMLButtonElement>('undo').disabled=!choices.size
 el<HTMLButtonElement>('copy').disabled=data.lock==='signed'
 el('copytext').textContent=data.lock==='signed'?t('Anteprima nascosta','Preview hidden'):preview(data,choices)
 el('summary').textContent=choices.size
   ?t('Parametri esclusi','Excluded fields')+' · '+choices.size+' / '+data.rows.length
   :t('Originale invariato','Unchanged original')
 for(const row of el('rows').children)row.classList.toggle('selected',!!row.querySelector('input:checked'))
}
async function copy(){
 if(!data||data.lock==='signed')return
 const id=generation
 try{
  await navigator.clipboard.writeText(preview(data,choices))
  if(generation===id)el('copied').textContent=t('Copiato','Copied')
 }catch{
  if(generation!==id)return
  const range=new Range();range.selectNodeContents(el('copytext'))
  el('copytext').focus()
  const selection=window.getSelection()
  selection?.removeAllRanges();selection?.addRange(range)
  el('copied').textContent=t('Testo selezionato. Usa Copia.','Text selected. Use Copy.')
 }
}
function suiteLink(name: string) {
  if (name === 'LinkUV') return name
  const slug = name === 'TextUV' ? 'textuv-inspector' : name.toLowerCase()
  return `<a href="https://0x0dc.github.io/${slug}/" target="_blank" rel="noopener noreferrer">${name} <span aria-hidden="true">↗</span></a>`
}

function open(section:'suite'|'privacy'|'about'|'example'){
 lastButton=el(section)
 const titles={suite:'UV Suite by Orbita DC',privacy:'Privacy',about:t('Come funziona','How it works'),example:t('Scegli un esempio','Choose an example')}
 dialog.innerHTML='<div class="bar"><h2 id="modal-title">'+titles[section]+'</h2><button autofocus aria-label="'+t('Chiudi','Close')+'">'+icon('close')+'</button></div>'
 dialog.querySelector('button')!.onclick=()=>dialog.close()
 const line=(text:string)=>{const p=document.createElement('p');p.textContent=text;dialog.append(p)}
 if(section==='suite'){
  const apps:[string,Glyph,string][]=[
   ['TextUV','cursor',t('Caratteri invisibili e Unicode','Invisible characters and Unicode')],
   ['TabUV','eye',t('Il browser visto da Iride','Your browser through Iride’s eye')],
   ['LinkUV','link',t('Indirizzi web','Web addresses')],
   ['FileUV','file',t('Indizi sul formato dei file','File format clues')],
   ['PhotoUV','photo',t('Metadati delle fotografie','Photo metadata')]
  ]
  line(t('Cinque strumenti indipendenti. I dati restano nell’app che li ha aperti. Gli altri strumenti si aprono online in una nuova scheda.','Five independent tools. Data stays in the app that opened it. Other tools open online in a new tab.'))
  for(const [name,glyph,description] of apps){
   const item=document.createElement('div')
   item.className='app '+name
   item.innerHTML=icon(glyph,22)+'<div><strong>'+suiteLink(name)+'</strong>'+(name==='LinkUV'?'<em>'+t('In uso','In use')+'</em>':'')+'<small>'+description+'</small></div>'
   dialog.append(item)
  }
 }else if(section==='example'){
  line(t('Un esempio sostituisce il contenuto attuale.','An example replaces your current input.'))
  const labels=[t('Una ricerca con due parametri UTM','Search with two UTM fields'),t('Campi ripetuti e porta esplicita','Duplicate fields and an explicit port'),t('Firma simulata','Simulated signature')]
  examples.forEach((s,i)=>{
   const button=document.createElement('button')
   button.className='demo';button.textContent=labels[i];button.onclick=()=>{
    sample=i;dialog.close();el<HTMLTextAreaElement>('url').value=s;analyze()
   };dialog.append(button)
  })
 }else if(section==='privacy'){
  line(t('Il browser esamina il testo sul dispositivo. LinkUV non apre gli indirizzi, non cerca la destinazione dei link brevi e non salva cronologie.','Your browser inspects the text locally. LinkUV never visits URLs, resolves short links or stores a history.'))
  line(t('Il sito che distribuisce l’app può registrare la richiesta iniziale, incluso il tuo indirizzo IP. Puoi usare la copia scaricabile senza rete.','The host may log the initial page request, including your IP address. You can run the downloaded copy offline.'))
  line(t('Azzera rimuove input e risultati dalla pagina. La copia negli appunti è una tua scelta e rimane sotto il controllo del sistema.','Clear removes input and results from this page. Copying is optional and the clipboard is managed by your system.'))
 }else{
  line(t('L’host è quello interpretato dal browser. Percorso, parametri e frammento sono riportati come scritti. L’assenza di una porta esplicita è indicata da un trattino.','Host is shown as parsed by the browser. Path, fields and fragment are shown as entered. A dash means no explicit port was supplied.'))
  line(t('Puoi escludere singolarmente sei campi comuni delle campagne UTM. I campi sconosciuti restano. L’ordine, i caratteri codificati e le ripetizioni dei campi conservati non cambiano.','You can exclude six common UTM campaign fields individually. Unknown fields stay. Order, encoding and repeated fields are preserved.'))
  line('utm_source · utm_medium · utm_campaign · utm_id · utm_term · utm_content')
  line(t('Alcune firme o strutture insolite bloccano le modifiche. Un parametro personalizzato può sfuggire al controllo. Verifica sempre cosa stai condividendo.','Some signatures or unusual structures disable edits. Custom parameters can go undetected. Always review what you share.'))
 }
 dialog.showModal();dialog.scrollTop=0
}
dialog.onclose=()=>{lastButton?.focus({preventScroll:true});lastButton=null;dialog.replaceChildren()}
window.addEventListener('pagehide',clear)
mount(examples[0])
analyze()

