import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {pathToFileURL} from 'node:url'

test('select a single occurrence offline, restore and reset without sending any input',async({page,context})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async(s:string)=>{(window as any).copied=s}}}))
 const payload='https://example.org:8443/list?tag=1&utm_source=test-only&tag=2&utm_source=second&q=a%2Bb%20c#x'
 const events:string[]=[]
 page.on('console',m=>{if(m.text().includes('test-only'))events.push('console')})
 await page.goto('/')
 await page.locator('#url').waitFor()
 await context.setOffline(true)
 page.on('request',req=>events.push(req.resourceType()))
 await page.locator('#url').fill(payload)
 await page.locator('#url').press('Control+Enter')
 await expect(page.locator('dd')).toHaveText(['https','example.org','8443','/list','#x'])
 await page.locator('#omit-1').check()
 const expected=payload.replace('&utm_source=test-only','')
 await expect(page.locator('#copytext')).toHaveText(expected)
 await page.locator('#copy').click()
 await expect.poll(()=>page.evaluate(()=>(window as any).copied)).toBe(expected)
 await page.locator('#language').click()
 await expect(page.locator('#copytext')).toHaveText(expected)
 await page.locator('#suite').click()
 await expect(page.locator('.app')).toHaveCount(5)
 const links = page.locator('dialog a')
 await expect(links).toHaveCount(4)
 for (const slug of ['textuv-inspector', 'tabuv', 'fileuv', 'photouv']) {
   const link = page.locator(`dialog a[href="https://0x0dc.github.io/${slug}/"]`)
   await expect(link).toHaveAttribute('target', '_blank')
   await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
 }
 await page.keyboard.press('Escape')
 await expect(page.locator('#suite')).toBeFocused()
 await page.locator('#undo').click()
 await expect(page.locator('#copytext')).toHaveText(payload)
 await page.locator('#reset').click()
 await expect(page.locator('#url')).toHaveValue('')
 await expect(page.locator('#url')).toBeFocused()
 expect(await page.content()).not.toContain('test-only')
 expect(await page.evaluate(()=>[location.search,location.hash,localStorage.length,sessionStorage.length,document.cookie])).toEqual(['','',0,0,''])
 expect(events).toEqual([])
})
test('clipboard denial, invalid input, signed demo and inert text',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
 await page.goto('/')
 await page.locator('#copy').click()
 expect(await page.evaluate(()=>getSelection()?.toString())).toBe(await page.locator('#url').inputValue())
 await page.locator('#example').click()
 await page.locator('.demo').last().click()
 await expect(page.locator('#copy')).toBeDisabled()
 await expect(page.locator('#rows input')).toHaveCount(0)
 await page.locator('#url').fill('mailto:test@example.org')
 await page.locator('#inspect').click()
 await expect(page.locator('#output')).toBeHidden()
 await expect(page.locator('#feedback')).toContainText('http')
 await page.locator('#url').fill('https://example.org/a?x=<b>hello</b>#<img>')
 await page.locator('#inspect').click()
 await expect(page.locator('#output b, #output img, #output a')).toHaveCount(0)
 await expect(page.locator('.value')).toHaveText('<b>hello</b>')
})
test('distribution runs from file without any requests to a host',async({page})=>{
 const requests:string[]=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 await page.goto(pathToFileURL('dist/LinkUV.html').href)
 await page.locator('#omit-1').check()
 await expect(page.locator('#copytext')).toHaveText('https://example.org/cerca?q=aurora&utm_medium=email#foto')
 expect(requests).toEqual([])
})
test('responsive Italian and English, keyboard, dialogs and accessibility',async({page})=>{
 await page.goto('/')
 await expect(page.locator('header')).toHaveCount(1)
 for(const width of [320,375,770,1280]){
  await page.setViewportSize({width,height:720})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
 }
 const audit=async()=>{
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
 }
 await audit()
 await page.setViewportSize({width:320,height:680})
 await page.locator('#language').click()
 await page.locator('#omit-1').press('Space')
 await expect(page.locator('#omit-1')).toBeChecked()
 await audit()
 for(const id of ['about','privacy','example','suite']){
  await page.locator('#'+id).click()
  await expect(page.locator('dialog')).toBeVisible()
  expect(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('#'+id)).toBeFocused()
 }
})
test('a fragment with a possible credential suppresses sharing and output',async({page})=>{
 await page.goto('/')
 await page.locator('#url').fill('https://example.org/?utm_source=demo#access_token=FICTITIOUS')
 await page.locator('#inspect').click()
 await expect(page.locator('#output')).not.toContainText('FICTITIOUS')
 await expect(page.locator('#copy')).toBeDisabled()
 await expect(page.locator('#rows input')).toHaveCount(0)
})
