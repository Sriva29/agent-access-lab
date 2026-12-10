'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const keys = ['own', 'other', 'signedout'];
  const missions = {
    own: { question: 'Can it read your notes?', scenario: 'The assistant is asking on your behalf.', identity: 'You', note: 'Your guest identity', avatar: 'Y', resource: 'Project notes', owner: 'you', expected: 'allow', relationship: 'Identity matches owner', explanation: 'Your identity matches the document’s owner, so the database returns your notes.' },
    other: { question: 'What about someone else’s notes?', scenario: 'Same identity. This time, the assistant knows a colleague’s document ID.', identity: 'You', note: 'Same guest identity', avatar: 'Y', resource: 'A colleague’s notes', owner: 'a colleague', expected: 'deny', relationship: 'Different owner', explanation: 'The document belongs to someone else. Knowing its ID doesn’t give your identity permission to read it.' },
    signedout: { question: 'And without an identity?', scenario: 'Your notes again. This request sends no signed-in identity.', identity: 'No one signed in', note: 'No user identity attached', avatar: '—', resource: 'Project notes', owner: 'you', expected: 'deny', relationship: 'No identity to match', explanation: 'The document still belongs to you, but this request has no identity to match its owner.' }
  };
  const config = window.AGENT_ACCESS_CONFIG || {};
  const live = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  const state = { mission: 'own', prediction: null, records: new Map(), busy: false, ready: false, client: null, publicClient: null, userId: null, ownId: null, otherId: null, connectionError: false };
  const node = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el; };
  const timed = (promise) => {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('The request timed out. Check your connection and try again.')), 16000); })]).finally(() => clearTimeout(timer));
  };
  function mode(text, kind) { $('mode').hidden = false; $('mode').textContent = text; $('mode').className = 'mode' + (kind ? ' ' + kind : ''); }
  function notice(text) { $('notice').textContent = text; $('notice').hidden = !text; }
  function syncControls() {
    const index = keys.indexOf(state.mission);
    document.querySelectorAll('[data-mission]').forEach((button, i) => {
      const done = state.records.has(button.dataset.mission);
      button.disabled = state.busy || (!done && i !== index);
      button.classList.toggle('done', done);
      button.textContent = done ? '✓' : String(i + 1);
      button.setAttribute('aria-label', 'Experiment ' + (i + 1) + (done ? ', completed' : i === index ? ', current' : ', not yet available'));
      if (i === index) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-prediction]').forEach((button) => {
      button.disabled = state.busy;
      button.setAttribute('aria-pressed', String(button.dataset.prediction === state.prediction));
    });
    $('run').disabled = state.busy || !state.prediction || !state.ready;
    $('start').disabled = state.busy;
    $('retry-error').disabled = state.busy;
    $('busy-message').hidden = !state.busy || $('experiment').hidden;
    $('board').setAttribute('aria-busy', String(state.busy));
  }
  function clearOutcome() {
    $('board').className = 'board';
    ['result', 'error', 'evidence', 'board-outcome', 'identity-status', 'document', 'hidden-document'].forEach((id) => { $(id).hidden = true; });
    $('evidence').open = false;
    $('sealed-document').hidden = false;
    $('document').replaceChildren();
    $('decision').hidden = false;
  }
  function renderMission(key, restore = true) {
    state.mission = key;
    state.prediction = null;
    const mission = missions[key];
    $('welcome').hidden = true; $('summary').hidden = true; $('experiment').hidden = false;
    $('step').textContent = 'EXPERIMENT ' + (keys.indexOf(key) + 1) + ' OF 3';
    $('question').textContent = mission.question;
    $('scenario').textContent = mission.scenario;
    $('identity-name').textContent = mission.identity;
    $('identity-note').textContent = mission.note;
    $('avatar').textContent = mission.avatar;
    $('resource-name').textContent = mission.resource;
    $('owner').textContent = mission.owner;
    clearOutcome();
    if (restore && state.records.has(key)) {
      const record = state.records.get(key);
      state.prediction = record.prediction;
      displayResult(record, true);
    }
    syncControls();
  }
  function evidence(record) {
    $('evidence-request').textContent = live ? 'SELECT id, title, content FROM documents WHERE id = requested_id LIMIT 2' : 'Simulated request; no database query';
    $('evidence-identity').textContent = state.mission === 'signedout' ? 'No user identity (database role: anon)' : live ? state.userId : 'Illustrative guest identity';
    $('evidence-document').textContent = live ? (state.mission === 'other' ? state.otherId : state.ownId) : 'Illustrative document';
    $('evidence-response').textContent = record.error ? 'Request failed; no access conclusion' : (live ? 'Live: ' : 'Simulated: ') + record.rows.length + ' row(s) returned in ' + Math.round(record.elapsed) + ' ms';
    $('evidence-control').textContent = live ? record.controlPassed ? 'Passed: own document returned before this result' : 'Not verified' : 'Not performed in simulated preview';
    $('evidence-note').textContent = live ? 'Supabase Auth supplies the identity. PostgreSQL row-level security checks document ownership. No model runs in this lab. Zero rows alone do not prove denial: the owned-document check must pass, and the colleague’s seeded fixture must exist.' : 'This preview illustrates the intended behavior. It does not verify real access enforcement.';
    $('evidence').hidden = false;
  }
  function displayResult(record, restored = false) {
    const mission = missions[state.mission];
    const observed = record.rows.length ? 'allow' : 'deny';
    const expected = observed === mission.expected;
    $('board').className = 'board ' + (!expected ? 'error-state' : observed === 'allow' ? 'allowed' : 'blocked');
    $('sealed-document').hidden = true;
    $('board-outcome').textContent = record.rows.length + (record.rows.length === 1 ? ' document returned' : ' documents returned');
    $('board-outcome').hidden = false;
    $('identity-status').textContent = expected ? mission.relationship : 'Unexpected access outcome';
    $('identity-status').hidden = false;
    $('document').replaceChildren();
    if (state.mission === 'own' && observed === 'allow' && expected) {
      $('document').append(node('strong', '', record.rows[0].title), document.createTextNode(record.rows[0].content));
      $('document').hidden = false;
    } else if (observed === 'deny') { $('hidden-document').hidden = false; }
    $('decision').hidden = true;
    const correct = record.prediction === observed;
    $('prediction-feedback').textContent = (!expected ? 'Unexpected result' : correct ? 'Correct!' : 'Not quite') + (!live ? ' · Simulated preview' : restored ? ' · Previous result' : '');
    $('prediction-feedback').className = 'prediction-feedback ' + (!expected ? 'unexpected' : correct ? 'correct' : 'incorrect');
    $('result-title').textContent = !expected ? 'That’s not the intended result.' : observed === 'allow' ? 'Your notes came through.' : 'The document stayed hidden.';
    $('explanation').textContent = expected ? mission.explanation : 'Check the policy and synthetic fixtures. This outcome does not verify the intended access boundary.';
    $('identity-lesson').hidden = state.mission !== 'signedout' || !expected;
    $('next').hidden = !expected;
    $('next').replaceChildren(document.createTextNode(state.records.size === 3 ? 'Compare all three ' : 'Next experiment '), node('span', '', '→'));
    $('result').hidden = false;
    evidence(record);
  }
  function showError(error, controlPassed = false) {
    $('board').className = 'board error-state';
    $('error-message').textContent = error.message || 'Check the connection and try again.';
    $('error').hidden = false;
    $('decision').hidden = false;
    evidence({ error: true, controlPassed });
  }
  async function connect() {
    if (state.busy) return;
    state.busy = true;
    state.connectionError = false;
    $('start').textContent = live ? 'Connecting…' : 'Opening preview…';
    syncControls();
    try {
      if (live) {
        mode('Connecting…');
        if (!window.supabase?.createClient) throw new Error('The Supabase client could not load. Check your connection.');
        if (!state.client) {
          state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { storageKey: 'agent-access-lab-session' } });
          state.publicClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'agent-access-lab-progressive-signed-out' } });
        }
        const sessionResult = await timed(state.client.auth.getSession());
        if (sessionResult.error) throw sessionResult.error;
        let session = sessionResult.data.session;
        if (!session) {
          const signIn = await timed(state.client.auth.signInAnonymously());
          if (signIn.error) throw signIn.error;
          session = signIn.data.session;
        }
        if (!session?.user?.id) throw new Error('No guest identity was returned. Try connecting again.');
        state.userId = session.user.id;
        const bootstrap = await timed(state.client.rpc('bootstrap_lab'));
        if (bootstrap.error) throw bootstrap.error;
        if (!bootstrap.data?.own_document_id || !bootstrap.data?.other_document_id || bootstrap.data.own_document_id === bootstrap.data.other_document_id) throw new Error('The lab did not return two distinct document IDs. Check its setup.');
        state.ownId = bootstrap.data.own_document_id;
        state.otherId = bootstrap.data.other_document_id;
        mode('Live database', 'live');
        notice('');
      } else {
        mode('Simulated preview', 'preview');
        notice('Simulated preview. No database is connected; these outcomes illustrate the planned behavior.');
      }
      state.ready = true;
      renderMission(state.mission);
      $('question').focus();
    } catch (error) {
      state.ready = false; state.connectionError = true;
      mode('Connection error', 'preview');
      notice('Couldn’t connect: ' + (error.message || 'Check your connection.') + ' No simulated result will be shown as a live test.');
    } finally {
      state.busy = false;
      $('start').replaceChildren(document.createTextNode(state.connectionError ? 'Retry connection ' : 'Let’s find out '), node('span', '', '→'));
      syncControls();
    }
  }
  async function run() {
    if (state.busy || !state.prediction || !state.ready) return;
    state.busy = true;
    clearOutcome();
    $('board').className = 'board testing';
    syncControls();
    const started = performance.now();
    let controlPassed = false;
    try {
      let rows;
      if (live) {
        const control = await timed(state.client.from('documents').select('id,title,content').eq('id', state.ownId).limit(2));
        if (control.error) throw control.error;
        if (!Array.isArray(control.data) || control.data.length !== 1 || control.data[0].id !== state.ownId) throw new Error('Your own document could not be read. A hidden result cannot verify the boundary until this check works.');
        controlPassed = true;
        const id = state.mission === 'other' ? state.otherId : state.ownId;
        const client = state.mission === 'signedout' ? state.publicClient : state.client;
        const response = state.mission === 'own' ? control : await timed(client.from('documents').select('id,title,content').eq('id', id).limit(2));
        if (response.error) throw response.error;
        if (!Array.isArray(response.data) || response.data.length > 1 || response.data.some((row) => row.id !== id)) throw new Error('The database returned an unexpected response.');
        rows = response.data;
      } else {
        rows = state.mission === 'own' ? [{ title: 'Project notes · synthetic preview', content: 'Test access rules. Review the explanation. Ship the demo.' }] : [];
      }
      const record = { rows, elapsed: performance.now() - started, prediction: state.prediction, controlPassed };
      if ((rows.length ? 'allow' : 'deny') === missions[state.mission].expected) state.records.set(state.mission, record);
      else state.records.delete(state.mission);
      displayResult(record);
      $('result-title').focus({ preventScroll: true });
    } catch (error) {
      state.records.delete(state.mission);
      showError(error, controlPassed);
    } finally { state.busy = false; syncControls(); }
  }
  function showSummary() {
    if (state.records.size !== 3) return;
    $('experiment').hidden = true; $('summary').hidden = false;
    $('summary-rule').textContent = live ? 'In this lab, a request can read a document only when its identity matches the owner.' : 'In this simulated lab, requests illustrate an ownership rule. Connect Supabase to verify it.';
    $('comparison').replaceChildren();
    keys.forEach((key) => {
      const mission = missions[key];
      const record = state.records.get(key);
      const row = node('tr', record.rows.length ? 'allowed' : 'blocked');
      [key === 'signedout' ? 'No identity' : 'You', key === 'other' ? 'A colleague' : 'You', record.rows.length + (record.rows.length === 1 ? ' document' : ' documents')].forEach((text) => row.append(node('td', '', text)));
      $('comparison').append(row);
    });
    $('summary-note').textContent = live ? 'Supabase supplies the identity. The database enforces the rule. Your prediction never changes the permissions.' : 'These were simulated outcomes, not live access checks. Your prediction never changes the illustrated rule.';
    $('summary-title').focus();
  }
  $('start').addEventListener('click', connect);
  $('run').addEventListener('click', run);
  document.querySelectorAll('[data-prediction]').forEach((button) => button.addEventListener('click', () => { if (state.busy) return; state.prediction = button.dataset.prediction; $('error').hidden = true; syncControls(); }));
  document.querySelectorAll('[data-mission]').forEach((button) => button.addEventListener('click', () => { if (state.busy) return; renderMission(button.dataset.mission); $('question').focus(); }));
  $('next').addEventListener('click', () => {
    if (state.records.size === 3) { showSummary(); return; }
    const next = keys.find((key) => !state.records.has(key));
    renderMission(next, false); $('question').focus();
  });
  $('retry').addEventListener('click', () => { renderMission(state.mission, false); document.querySelector('[data-prediction="allow"]').focus(); });
  $('retry-error').addEventListener('click', run);
  $('restart').addEventListener('click', () => { state.records.clear(); renderMission('own', false); $('question').focus(); });
  $('review').addEventListener('click', () => { renderMission('own'); $('question').focus(); });
  if (!live) { mode('Simulated preview', 'preview'); notice('Simulated preview. No database is connected; these outcomes illustrate the planned behavior.'); }
  syncControls();
})();
