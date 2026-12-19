'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const Explorer = require('./core.js');
const read = name => fs.readFileSync(path.join(__dirname,name));
const data = JSON.parse(read('samples.js').toString().trim().replace(/^const GenIRData = /,'').replace(/;$/,''));
const example = JSON.parse(read('example.json'));

test('every bundled photo, generated frame, dialogue entry and similarity is present',()=>{
  const ids = Object.keys(data.gallery);
  assert.equal(ids.length,13);
  assert.equal(data.cases.length,3);
  function checkJPEG(name) {
    const buf=read(name);
    assert.equal(buf.readUInt16BE(0),0xffd8);
    assert.equal(buf.readUInt16BE(buf.length-2),0xffd9);
  }
  for(const m of Object.values(data.gallery)) {
    assert.ok(m.author && m.title && m.url.startsWith('https://www.flickr.com/'));
    checkJPEG(m.file);
  }
  for(const sample of data.cases) {
    assert.equal(sample.rounds.length,11);
    assert.equal(sample.target,data.gallery[sample.id].file);
    for(const [i,r] of sample.rounds.entries()) {
      assert.equal(r.round,i);
      checkJPEG(r.file);
      assert.ok(r.caption.length>0);
      assert.ok(i===0 ? r.comparison===null : r.comparison.length>0);
      assert.deepEqual(Object.keys(r.scores),ids);
      assert.ok(Object.values(r.scores).every(x=>Number.isFinite(x) && Math.abs(x)<=1));
    }
  }
});
test('sort by cosine descending, break ties by image ID and use one-based ranks',()=>{
  const result=Explorer.ranking({'3':0.5,'2':0.5,'1':-0.4},'3');
  assert.deepEqual(result.rows,[['2',0.5],['3',0.5],['1',-0.4]]);
  assert.equal(result.rank,2);
  assert.equal(Explorer.ranking(null,'3'),null);
  assert.deepEqual(data.cases[1].rounds.map(r=>Explorer.ranking(r.scores,'560752').rank),
    [2,1,1,1,1,1,2,1,1,1,1]);
});
test('example opens as text or with selected files',()=>{
  const text=Explorer.bind(Explorer.parse(example),[],()=>assert.fail());
  assert.equal(text.target,null);
  assert.equal(text.rounds[0].file,null);
  assert.equal(text.rounds.length,2);
  const files=['560752.jpg','560752-0.jpg','560752-1.jpg'].map(name=>({name,size:42}));
  const loaded=Explorer.bind(Explorer.parse(example),files,f=>f.name);
  assert.equal(loaded.target,files[0].name);
  assert.equal(loaded.rounds[1].file,files[2].name);
});
test('nested GenIR names work, unsafe paths stay inert and round gaps remain visible',()=>{
  const input={rounds:[{round:2,rank:9,generated_image_path:'https://invalid.example/2.jpg'},
    {round:0,caption:'<script>',generated_image_path:'file:///test/bad.jpg'}]};
  const files=[{name:'original.jpg',size:10},{name:'generated_0.jpg',size:10}];
  const sample=Explorer.bind(Explorer.parse(input),files,f=>f.name);
  assert.equal(sample.rounds[0].file,'generated_0.jpg');
  assert.equal(sample.rounds[1].missing,true);
  assert.equal(sample.rounds[2].file,null);
  assert.equal(sample.rounds[2].rank,9);
});
test('invalid documents and duplicate filenames give actionable errors',()=>{
  for (const rounds of [[],[null],[{round:1},{round:1}],[{round:101}],[{round:-1}],['hello']])
    assert.throws(()=>Explorer.parse({rounds}));
  const f={name:'a.jpg',size:1};
  assert.throws(()=>Explorer.bind(Explorer.parse(example),[f,f],()=>{}),/Duplicate/);
});
