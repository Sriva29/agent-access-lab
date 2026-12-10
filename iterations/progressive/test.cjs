// Dependency-free checks for the actual UI controller with controlled API outcomes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

class Element {
  constructor() { this.hidden = false; this.disabled = false; this.dataset = {}; this.attributes = {}; this.handlers = {}; this.children = []; this.className = ''; this.textContent = ''; this.open = false; this.classList = { toggle: (name, enabled) => { const names = new Set(this.className.split(' ').filter(Boolean)); if (enabled) names.add(name); else names.delete(name); this.className = [...names].join(' '); } }; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; this.textContent = children.map((child) => child.textContent || '').join(''); }
  addEventListener(name, callback) { this.handlers[name] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  focus() {}
  async click() { assert.equal(this.disabled, false, 'Cannot activate a disabled control'); await this.handlers.click(); }
}
function harness(options = {}) {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => [match[1], new Element()]));
  for (const match of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*\bhidden[^>]*>/g)) elements.get(match[1]).hidden = true;
  const missionButtons = ['own', 'other', 'signedout'].map((key) => { const button = new Element(); button.dataset.mission = key; return button; });
  const predictionButtons = ['allow', 'deny'].map((key) => { const button = new Element(); button.dataset.prediction = key; return button; });
  const calls = [];
  let guest = !options.noSession;
  const own = { id: 'own-id', title: '<script>not HTML</script>', content: 'Synthetic notes' };
  const api = (signedout) => ({
    auth: {
      getSession: async () => options.sessionError ? {error: new Error('Session unavailable')} : {data: {session: guest ? {user: {id: 'guest-id'}} : null}},
      signInAnonymously: async () => { calls.push('signIn'); guest = true; return {data: {session: {user: {id:'guest-id'}}}}; }
    },
    rpc: async (name) => {calls.push(name); return options.bootstrapError ? {error:new Error('Bootstrap failed')} : {data:{own_document_id:'own-id',other_document_id:'other-id'}};},
    from: (table) => ({select: (selection) => ({eq: (column, id) => ({limit: async () => {
      calls.push({signedout,table,selection,column,id});
      if (options.requestError && (signedout || id === 'other-id')) return {error:new Error('Network unavailable')};
      if (options.controlError && !signedout && id === 'own-id') return {data:[]};
      if (options.wrongId && !signedout && id === 'own-id') return {data:[{...own,id:'wrong-id'}]};
      return {data: signedout ? [] : id === 'own-id' ? [own] : options.leak ? [{id:'other-id',title:'Protected',content:'Should not be displayed'}] : []};
    }})})})
  });
  const document = {
    getElementById: (id) => {assert(elements.has(id),'Unknown HTML id '+id); return elements.get(id);},
    createElement: () => new Element(), createTextNode: (text) => ({textContent:text}),
    querySelectorAll: (selector) => selector === '[data-mission]' ? missionButtons : selector === '[data-prediction]' ? predictionButtons : [],
    querySelector: () => predictionButtons[0]
  };
  let clientCount = 0;
  const window = options.preview ? {} : {AGENT_ACCESS_CONFIG:{supabaseUrl:'https://example.invalid',supabaseAnonKey:'public-test'},supabase:{createClient:(_url,_key,settings) => {calls.push({settings}); return api(clientCount++ === 1);}}};
  vm.runInNewContext(source, {window, document, performance:{now:()=>0}, setTimeout, clearTimeout});
  return {el:(id)=>elements.get(id), calls, missions:missionButtons, predictions:predictionButtons, start:()=>elements.get('start').click(), predict:async (prediction) => {await predictionButtons[prediction==='allow'?0:1].click(); await elements.get('run').click();}};
}
async function test() {
  const h = harness({noSession:true});
  assert(h.el('experiment').hidden, 'Do not show experiment before start');
  assert(h.el('run').disabled, 'Prediction is required');
  await h.start();
  assert.equal(h.calls.filter((call)=>call==='signIn').length,1);
  assert(h.el('run').disabled);
  assert(h.el('evidence').hidden);
  assert(h.missions[1].disabled, 'Do not allow skipping ahead');
  await h.predict('deny');
  assert.equal(h.el('result-title').textContent,'Your notes came through.');
  assert.match(h.el('prediction-feedback').textContent,/^Not quite/);
  assert.equal(h.el('document').children[0].textContent,'<script>not HTML</script>', 'Returned titles are rendered as text');
  await h.el('next').click();
  assert(h.el('document').hidden, 'Do not carry a previous document into a new mission');
  await h.predict('deny');
  assert.equal(h.el('board-outcome').textContent,'0 documents returned');
  assert.equal(h.el('prediction-feedback').textContent,'Correct!');
  assert.match(h.el('board').className,/blocked/);
  await h.el('next').click();
  await h.predict('deny');
  assert.equal(h.el('identity-lesson').hidden,false);
  const reads=h.calls.filter((call)=>call && call.table==='documents');
  assert.deepEqual(reads.map((read)=>[read.signedout,read.id]),[[false,'own-id'],[false,'own-id'],[false,'other-id'],[false,'own-id'],[true,'own-id']]);
  assert.equal(h.calls[1].settings.auth.persistSession,false,'Signed-out client must not persist identity');
  await h.el('next').click();
  assert.equal(h.el('summary').hidden,false);
  assert.equal(h.el('comparison').children.length,3);
  await h.el('review').click();
  assert.match(h.el('prediction-feedback').textContent,/Previous result/);
  await h.el('retry').click();
  assert(h.el('run').disabled);

  for (const options of [{controlError:true},{wrongId:true}]) {
    const failure=harness(options); await failure.start(); await failure.predict('allow');
    assert.equal(failure.el('error').hidden,false);
    assert.equal(failure.el('result').hidden,true);
    assert(failure.missions[1].disabled,'Failed positive controls do not complete the experiment');
  }
  const requestFailure=harness({requestError:true}); await requestFailure.start(); await requestFailure.predict('allow'); await requestFailure.el('next').click(); await requestFailure.predict('deny');
  assert.equal(requestFailure.el('error').hidden,false);
  assert.match(requestFailure.el('evidence-response').textContent,/no access conclusion/);

  const leak=harness({leak:true}); await leak.start(); await leak.predict('allow'); await leak.el('next').click(); await leak.predict('deny');
  assert.equal(leak.el('next').hidden,true, 'Unexpected access cannot advance completion');
  assert.equal(leak.el('document').hidden,true, 'Do not display unexpected colleague content');
  assert.match(leak.el('result-title').textContent,/not the intended/);

  for (const options of [{sessionError:true},{bootstrapError:true}]) {
    const connectionFailure=harness(options); await connectionFailure.start();
    assert(connectionFailure.el('experiment').hidden);
    assert.match(connectionFailure.el('notice').textContent,/No simulated result/);
    assert.match(connectionFailure.el('mode').textContent,/Connection error/);
  }
  const existing=harness(); await existing.start(); assert(!existing.calls.includes('signIn'),'Reuse an existing guest session');
  const preview=harness({preview:true}); await preview.start(); await preview.predict('allow');
  assert.match(preview.el('mode').textContent,/Simulated/);
  assert.match(preview.el('prediction-feedback').textContent,/Simulated preview/);
  assert.equal(preview.calls.length,0,'Preview must not make live requests');
  console.log('PASS: live flow, controls, signed-out client, wrong prediction, replay, failures, unexpected access, safe text rendering, session reuse, and preview labels.');
}
module.exports = test;
if (require.main === module) test().catch((error)=>{ console.error(error); process.exitCode=1; });
