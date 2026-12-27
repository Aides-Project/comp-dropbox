import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/dropbox.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import files from '../component/views/files.json' with {type:'json'}
import transfer from '../component/views/transfer.json' with {type:'json'}
import recent from '../component/widgets/recent.json' with {type:'json'}

function inputs(page,id){return page.actions.find(a=>a.id===id).input}
function controls(nodes){return nodes.flatMap(n=>[n,...controls(n.children??[])])}

test('Folder setup explains the private Dropbox selection and automatic ID in both languages',()=>{
  const key='connector.'+manifest.connectors[0].id+'.resourceHint'
  assert.match(en[key],/private top-level folder/)
  assert.match(zh[key],/私人顶层文件夹/)
  for(const locale of [en,zh]) assert.match(locale[key],/dbid:…\/\d+\/id:…/)
})

test('Native pages, both dictionaries and read-only automatic sources',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const entry of [...manifest.views,...manifest.widgets]){
    assert.deepEqual(entry.requires,['connector:dropbox'])
    const raw=readFileSync(new URL('../component/'+entry.entry,import.meta.url),'utf8')
    for(const [,key] of raw.matchAll(/@l10n:([\w.-]+)/g)){
      assert.ok(en[key]?.trim(), key)
      assert.ok(zh[key]?.trim(), key)
    }
    const page=JSON.parse(raw)
    assert.equal(page.presentationVersion,4)
    assert.ok(page.accessibility&&page.emptyState&&page.errorState)
    for(const source of page.dataSources){
      const op=connector.operations.find(o=>o.id===source.operation)
      assert.ok(op.effects.every(effect=>['read','outbound'].includes(effect)))
      assert.ok(['browse','list','recent'].includes(op.id))
    }
    for(const action of page.actions) assert.ok(controls(page.layout).some(n=>n.type!=='result'&&n.action===action.id),action.id)
  }
  assert.equal(recent.actions.length,0)
  for(const key of ['source','resource','asOf','status','retryAfter']){
    assert.ok(controls(recent.layout).some(n=>n.source==='recent'&&n.fields.includes(key)))
  }
})

test('Browse loads without a search term and writes track the loaded folder, not the text draft',()=>{
  for(const page of [files,transfer]){
    assert.deepEqual(page.dataSources.find(s=>s.id==='browse').input,{folder:'$state.folder',query:'$state.query',offset:'$state.offset'})
    for(const action of page.actions.filter(a=>['mkdir','rename','move','upload','download'].includes(a.operation))){
      assert.equal(action.input.folder,'$data.browse.folder')
      assert.equal(action.input.resource,'$data.browse.resource')
      if(['mkdir','upload'].includes(action.operation))assert.equal(action.input.folderVersion,'$data.browse.version')
      else {
        assert.equal(action.input.id,'$row.id')
        assert.equal(action.input.version,'$row.version')
      }
    }
  }
  const move=inputs(files,'move')
  assert.equal(move.old,'$row.title')
  assert.equal(move.destination,inputs(files,'destination').folder)
  assert.equal(move.destinationVersion,'$result.version')
})

test('Reviewed local file and selected output are never free text or Chat actions',()=>{
  assert.deepEqual(inputs(transfer,'read'),{handle:'$row.handle'})
  const upload=inputs(transfer,'upload')
  for(const key of ['handle','name','digest']) assert.equal(upload[key],'$result.'+key)
  const download=inputs(transfer,'download')
  assert.equal(download.directory,'$data.list.directory')
  assert.equal(download.name,'$row.title')
  assert.deepEqual(controls(transfer.layout).filter(n=>n.reference),[])
  assert.deepEqual(controls(files.layout).filter(n=>n.reference),[])
  assert.deepEqual(inputs(transfer,'replace'),{...upload,id:'$state.replaceid',version:'$state.replaceversion'})
  assert.equal(files.chat,undefined)
})

test('Transfer help distinguishes inline preview from persistent copies in both languages',()=>{
  assert.ok(controls(transfer.layout).some(n=>n.text==='@l10n:save.help'))
  assert.match(en['save.help'],/Preview.*display.*download.*storage.*output folder/)
  assert.match(zh['save.help'],/预览.*展示.*下载.*存储.*输出目录/)
  assert.equal(inputs(transfer,'preview').directory,undefined)
  assert.equal(inputs(transfer,'download').directory,'$data.list.directory')
})

test('Both pages filter and page the actionable list instead of a detached result',()=>{
  for(const page of [files,transfer]){
    const browse=page.dataSources.find(source=>source.operation==='browse')
    assert.equal(browse.id,'browse')
    assert.deepEqual([page.state.folder,page.state.query,page.state.offset],['','',0])
    const nodes=controls(page.layout)
    assert.ok(nodes.some(n=>n.type==='list'&&n.source===browse.id&&n.children.length))
    for(const key of ['folder','query']){
      assert.ok(nodes.some(n=>n.id===key&&n.type==='search'&&!n.action&&!n.required))
    }
    assert.ok(!nodes.some(n=>n.id==='offset'))
    assert.ok(!page.actions.some(a=>a.input.query||a.input.offset))
    assert.ok(nodes.some(n=>n.type==='binding'))
    assert.ok(nodes.some(n=>n.source===browse.id&&n.fields.includes('status')))
    assert.ok(nodes.some(n=>n.source===browse.id&&n.fields.includes('resource')))
  }
})

test('Localize every service status, file type and origin without changing its wire value',()=>{
  const keys=new Set(['ui.status.pending','ui.status.unknown','ui.downloadable.true','ui.downloadable.false'])
  for(const {output} of connector.operations){
    for(const fields of [output.properties,output.properties.items?.items.properties]){
      for(const field of ['status','type','kind']){
        for(const value of fields?.[field]?.enum??[]) keys.add('ui.'+field+'.'+value)
      }
    }
  }
  for(const key of keys){
    assert.ok(en[key]?.trim(),key)
    assert.ok(zh[key]?.trim(),key)
    assert.notEqual(en[key],zh[key])
  }
})

test('Both views show localized account guidance and forward only the loaded root to remote actions',()=>{
  for(const page of [files,transfer]){
    const options=page.layout.find(node=>node.visibleWhen==='advanced')
    assert.ok(options.children.some(node=>node.text==='@l10n:scope.help'))
    for(const locale of [en,zh]){
      assert.match(locale['scope.help'],/Dropbox/)
      assert.match(locale['scope.help'],/private|私人/)
      assert.match(locale.error,/Dropbox/)
    }
    assert.ok(!('resource' in page.state))
    for(const action of page.actions){
      if(action.operation==='read') continue
      assert.equal(action.input.resource,'$data.browse.resource',action.id)
    }
  }
  assert.deepEqual(recent.dataSources.map(source=>[source.operation,source.input]),[['recent',{}]])
})

test('Recent changes previews localized file metadata in three sizes without changing the live source',()=>{
  assert.equal(recent.size,'medium')
  const {version,variants,sample}=recent.widgetPresentation
  assert.equal(version,1)
  assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
  assert.equal(recent.target,'files')
  assert.equal(sample.rows.length,4)
  for(const locale of [en,zh]){
    const rows=sample.rows.map(row=>Object.fromEntries(Object.entries(row).map(([key,ref])=>{
      assert.match(ref,/^@l10n:widget\.recent\.sample\./)
      return [key,locale[ref.slice(6)]]
    })))
    assert.equal(new Set(rows.map(row=>row.title)).size,rows.length)
    for(const {title,value,detail} of rows){
      assert.match(title,/^[^/]+\.(pdf|png|docx|csv)$/)
      assert.match(value,/^(?:[01]\d|2[0-3]):[0-5]\d$/)
      assert.match(detail,/^\d+(?:\.\d+)? [KM]B$/)
    }
    assert.deepEqual(rows.map(row=>row.value),rows.map(row=>row.value).sort().reverse())
  }
  const {widgetPresentation,...live}=recent
  assert.doesNotMatch(JSON.stringify(live),/widget\.recent\.sample\./)
})
