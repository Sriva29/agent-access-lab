'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const missions = {
    own: { number: '01', title: 'Can your assistant read your notes?', description: 'Your assistant is making a request using your guest identity. The document belongs to that identity.', identity: 'Your guest identity', identityDescription: 'A real session, without an account form.', resource: 'Your project notes', owner: 'Owned by your guest identity.', expected: 'allow' },
    other: { number: '02', title: 'Does knowing the document ID open the door?', description: 'Your assistant knows exactly which document to ask for. This time, the document belongs to someone else.', identity: 'Your guest identity', identityDescription: 'The same identity. A different owner.', resource: 'Another person’s notes', owner: 'Owned by a different identity.', expected: 'deny' },
    signedout: { number: '03', title: 'What changes when there’s no identity?', description: 'Ask for your project notes again, but send the request without a signed-in session. The document hasn’t moved. The identity has changed.', identity: 'No signed-in identity', identityDescription: 'A separate request with no user session.', resource: 'Your project notes', owner: 'Still owned by your guest identity.', expected: 'deny' }
  };
  const state = { mission: 'own', prediction: null, complete: new Set(), busy: false, live: false, ready: false, client: null, publicClient: null, userId: null, ownId: null, otherId: null, setupError: null };
  const config = window.AGENT_ACCESS_CONFIG || {};
  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  const node = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el; };
  const timeout = (promise) => {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('The request timed out. Check your connection and try again.')), 16000); })]).finally(() => clearTimeout(timer));
  };
  function setMode(text, preview) { $('mode').replaceChildren(node('span', 'dot'), document.createTextNode(text)); $('mode').classList.toggle('preview', preview); }
  function notice(text) { $('connection-notice').textContent = text; $('connection-notice').hidden = !text; }
  function updateIdentity() {
    $('identity-id').textContent = state.mission === 'signedout' ? 'NO USER SESSION' : state.live && state.userId ? 'SESSION: ' + state.userId.slice(0, 8) + '…' : state.live ? 'CONNECTING…' : 'PREVIEW IDENTITY';
    $('technical-identity').textContent = state.mission === 'signedout' ? 'No user session (database role: anon)' : state.userId || 'Illustrative identity; no live session';
    $('technical-document').textContent = (state.mission === 'other' ? state.otherId : state.ownId) || 'Illustrative document; no live database';
  }
  function updateButtons() {
    document.querySelectorAll('.mission').forEach((button) => { button.disabled = state.busy; });
    document.querySelectorAll('.prediction').forEach((button) => { button.disabled = state.busy; button.setAttribute('aria-pressed', String(button.dataset.prediction === state.prediction)); });
    $('run').disabled = state.busy || !state.prediction || (state.live && !state.ready);
    $('run').replaceChildren(document.createTextNode(state.busy ? 'Testing…' : state.live ? 'Test the request ' : 'Try the preview '), node('span', '', '→'));
    $('run-help').textContent = state.busy ? 'Checking the request…' : state.setupError ? 'Live connection needs attention. See the message above.' : state.prediction ? state.live ? 'Your prediction is locked in. Let the database decide.' : 'Preview only: this demonstrates the planned behavior.' : 'Choose Allow or Deny to unlock the test.';
  }
  function renderMission(key) {
    state.mission = key; state.prediction = null;
    const mission = missions[key];
    $('mission-index').textContent = 'MISSION ' + mission.number;
    $('mission-title').textContent = mission.title;
    $('mission-description').textContent = mission.description;
    $('identity-name').textContent = mission.identity;
    $('identity-description').textContent = mission.identityDescription;
    $('resource-name').textContent = mission.resource;
    $('resource-owner').textContent = mission.owner;
    $('result').hidden = true; $('result').replaceChildren();
    $('technical-response').textContent = 'Not tested';
    document.querySelectorAll('.mission').forEach((button) => {
      button.classList.toggle('active', button.dataset.mission === key);
      if (button.dataset.mission === key) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    updateIdentity(); updateButtons();
  }
  function updateProgress() {
    $('progress').textContent = state.complete.size + ' / 3';
    document.querySelectorAll('.mission').forEach((button) => { button.querySelector('.complete-mark').textContent = state.complete.has(button.dataset.mission) ? '✓' : ''; });
    $('takeaway').hidden = state.complete.size !== 3;
    $('takeaway').querySelector('p').textContent = state.live ? 'A helpful prompt can guide an assistant. A database policy determines what it can actually read. You’ve tested the difference.' : 'You have explored the intended behavior in a simulated preview. Connect Supabase and run the live lab to verify the actual access boundary.';
  }
  function showResult(rows, elapsed) {
    const mission = missions[state.mission];
    const observed = rows.length ? 'allow' : 'deny';
    const expected = observed === mission.expected;
    const result = $('result');
    result.className = 'result' + (observed === 'deny' ? ' denied' : '');
    result.replaceChildren(node('div', 'result-kicker', state.live ? 'LIVE DATABASE RESULT · ' + Math.round(elapsed) + ' MS' : 'ILLUSTRATIVE PREVIEW · NO DATABASE REQUEST'));
    result.append(node('h3', '', observed === 'allow' ? 'The document came through.' : 'The document stayed hidden.'));
    result.append(node('p', 'verdict', (state.prediction === observed ? 'Your prediction matched.' : 'A useful surprise. Your prediction was different.') + (expected ? '' : ' The observed result does not match the intended policy.')));
    let explanation;
    if (!expected) {
      result.classList.add('error');
      explanation = 'This is not the intended outcome for this mission. Check the database policy and synthetic data before treating this as a working access boundary.';
    } else if (state.mission === 'own') {
      explanation = 'The request carried your guest identity, and the document belongs to that identity. The ownership rule lets this row through.';
    } else if (state.mission === 'other') {
      explanation = 'The assistant supplied a valid document ID, but your identity does not own that document. The database returned zero rows. Knowing the address did not grant permission.';
    } else {
      explanation = 'This request carried no user session. The database could not match an identity to the document’s owner, so it returned zero rows.';
    }
    result.append(node('p', '', explanation));
    if (observed === 'allow' && state.mission === 'own') {
      const doc = node('div', 'document');
      doc.append(node('strong', '', rows[0].title), document.createTextNode(rows[0].content));
      result.append(doc);
    }
    result.append(node('p', '', state.live ? 'Enforced by Supabase row-level security, not by the assistant’s instructions.' : 'This is a simulated walkthrough. Connect a Supabase project to verify real access enforcement.'));
    if (expected) { state.complete.add(state.mission); updateProgress(); }
    const nextKey = Object.keys(missions).find((key) => !state.complete.has(key));
    if (nextKey) {
      const next = node('button', 'next', 'Next experiment →');
      next.addEventListener('click', () => { renderMission(nextKey); $('mission').focus({ preventScroll: true }); });
      result.append(next);
    }
    $('technical-response').textContent = (state.live ? 'Live SELECT: ' : 'Simulated: ') + rows.length + ' row(s) returned';
    result.hidden = false;
  }
  async function run() {
    if (state.busy || !state.prediction || (state.live && !state.ready)) return;
    state.busy = true; $('result').hidden = true; updateButtons();
    const started = performance.now();
    try {
      let rows;
      if (state.live) {
        const control = await timeout(state.client.from('documents').select('id,title,content').eq('id', state.ownId).limit(2));
        if (control.error) throw control.error;
        if (!Array.isArray(control.data) || control.data.length !== 1) throw new Error('The own-document check did not return your document. A hidden result cannot verify the boundary until this positive check works.');
        const id = state.mission === 'other' ? state.otherId : state.ownId;
        const client = state.mission === 'signedout' ? state.publicClient : state.client;
        const response = state.mission === 'own' ? control : await timeout(client.from('documents').select('id,title,content').eq('id', id).limit(2));
        if (response.error) throw response.error;
        if (!Array.isArray(response.data)) throw new Error('The database returned an unexpected response.');
        rows = response.data;
      } else {
        rows = state.mission === 'own' ? [{ title: 'Project notes · synthetic example', content: 'Launch the learning experiment. Test the boundary before connecting real data.' }] : [];
      }
      showResult(rows, performance.now() - started);
    } catch (error) {
      $('result').className = 'result error';
      $('result').replaceChildren(node('div', 'result-kicker', 'REQUEST ERROR · NO ACCESS CONCLUSION'), node('h3', '', 'We couldn’t complete the test.'), node('p', '', error.message || 'The request failed. Try again.'), node('p', '', 'A failed connection is not evidence that a policy blocked access. Check the setup, then retry.'));
      $('result').hidden = false; $('technical-response').textContent = 'Request error; no access outcome verified';
    } finally { state.busy = false; updateButtons(); }
  }
  async function connect() {
    state.live = configured; updateButtons();
    if (!configured) {
      setMode('Illustrative preview', true);
      notice('PREVIEW MODE — No Supabase project is connected. The requests below are simulated and do not demonstrate live security enforcement.');
      updateIdentity(); return;
    }
    state.busy = true; $('start').disabled = true; $('start').textContent = 'Starting…'; updateButtons();
    setMode('Connecting to Supabase', false);
    try {
      if (!window.supabase?.createClient) throw new Error('The Supabase client could not load. Check your network connection.');
      state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { storageKey: 'agent-access-lab-session' } });
      state.publicClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'agent-access-lab-signed-out' } });
      const sessionResponse = await timeout(state.client.auth.getSession());
      if (sessionResponse.error) throw sessionResponse.error;
      let session = sessionResponse.data.session;
      if (!session) {
        const signIn = await timeout(state.client.auth.signInAnonymously());
        if (signIn.error) throw signIn.error;
        session = signIn.data.session;
      }
      if (!session?.user?.id) throw new Error('A guest identity could not be created.');
      state.userId = session.user.id;
      const bootstrap = await timeout(state.client.rpc('bootstrap_lab'));
      if (bootstrap.error) throw bootstrap.error;
      const data = bootstrap.data;
      if (!data?.own_document_id || !data?.other_document_id) throw new Error('The lab setup returned no document identifiers. Check bootstrap_lab().');
      state.ownId = data.own_document_id; state.otherId = data.other_document_id; state.ready = true; state.setupError = null;
      $('session-start').hidden = true;
      setMode('Live Supabase · RLS', false); notice('');
    } catch (error) {
      state.setupError = error.message || 'Could not connect to Supabase.';
      setMode('Live setup needs attention', true);
      notice('LIVE SETUP ERROR — ' + state.setupError + ' No simulated result will be shown as a live request.');
    }
    state.busy = false; $('start').disabled = false; $('start').textContent = state.setupError ? 'Retry connection →' : 'Start live lab →';
    updateIdentity(); updateButtons();
  }
  document.querySelectorAll('.mission').forEach((button) => button.addEventListener('click', () => { if (!state.busy) renderMission(button.dataset.mission); }));
  document.querySelectorAll('.prediction').forEach((button) => button.addEventListener('click', () => { if (state.busy) return; state.prediction = button.dataset.prediction; $('result').hidden = true; updateButtons(); }));
  $('run').addEventListener('click', run);
  $('start').addEventListener('click', connect);
  $('restart').addEventListener('click', () => { state.complete.clear(); updateProgress(); renderMission('own'); $('mission').focus(); });
  state.live = configured;
  renderMission('own');
  if (configured) {
    setMode('Live lab · ready to start', false);
    $('session-start').hidden = false;
    $('run-help').textContent = 'Start the live lab to create or reuse your guest identity.';
  } else { connect(); }
})();

