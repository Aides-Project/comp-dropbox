import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/dropbox.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('Only one connected origin, a private directory and audited display or sync callers',()=>{
  assert.equal(manifest.id,'dropbox')
  assert.equal(manifest.minAidesVersion,'0.8.6')
  assert.deepEqual(connector.connections,[{id:'dropbox',origin:'https://api.dropboxapi.com'}])
  assert.deepEqual(connector.resources,[{id:'folder',type:'directory'}])
  const actions={browse:'read',details:'read',versions:'read',recent:'read',refresh:'refresh',
    mkdir:'create',rename:'update',move:'update',upload:'create',replace:'update',
    download:'create',preview:'read',list:'list',read:'read'}
  assert.deepEqual(connector.operations.map(o=>o.id).sort(),Object.keys(actions).sort())
  for(const op of connector.operations) {
    const local=['list','read'].includes(op.id), action=actions[op.id]
    const capability=local?'file':op.id==='refresh'?'sync':'service'
    const execution={adapter:'host',version:1,action,capability}
    if(!local) execution.profile={id:'dropbox'}
    assert.deepEqual(op.execution,execution)
    assert.deepEqual(op.resources,['folder'])
    assert.equal(op.connection,local?undefined:'dropbox')
    assert.deepEqual(op.availability,op.id==='recent'?['view','widget']:op.id==='refresh'?['automation']:['view'])
    assert.deepEqual(op.effects,local?['read']:[action==='refresh'?'read':action,'outbound'])
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
    assert.ok(cases.some(c=>c.operation===op.id&&c.expect==='deny'&&c.caller==='agent'))
    assert.ok(cases.some(c=>c.operation===op.id&&c.expect==='accept'))
  }
})

test('No-clobber upload and revision replacement require separate approvals',()=>{
  const op=id=>connector.operations.find(o=>o.id===id)
  for(const id of ['replace','upload']){
    const {input,output}=op(id)
    for(const k of ['resource','folderVersion','handle','name','digest']) assert.ok(input.required.includes(k))
    assert.deepEqual(output.properties.status.enum,['verified'])
    assert.ok(output.required.includes('digest'))
    assert.equal(input.properties.overwrite,undefined)
    for(const key of ['id','version']) assert.equal(input.required.includes(key),id==='replace')
  }
  assert.ok(op('move').input.required.includes('destinationVersion'))
  assert.ok(op('rename').input.required.includes('old'))
  assert.ok(op('download').input.required.includes('directory'))
})

test('Skill guides human approval without exposing content to a model',()=>{
  const skill=readFileSync(new URL('../component/'+manifest.skills[0].entry,import.meta.url),'utf8')
  for(const text of ['Dropbox grants no model access','Upload a new copy','Never retry automatically','保留旧版','上传新副本']) {
    assert.ok(skill.includes(text),text)
  }
})
