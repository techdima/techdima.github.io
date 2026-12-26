/* Voice Agents: the setup, as a client would click through it.
   The platform picked here is the one in the call diagram below it, and the other way round. */
(() => {
  const root = document.querySelector('.hire');
  if (!root) return;
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const steps = $$('.hire__side li button'), screens = $$('.screen'), nav = $$('.desk__nav button');
  const back = $('[data-back]'), next = $('[data-next]'), now = $('.hire__now'), main = $('.desk__main');
  const line = { Number: '+971 4 000 0000', Server: 'sip.example.com', Port: '5060', Username: 'ai-employee', Password: '••••••••••' };
  const PLATFORMS = {
    ElevenLabs: { copy: ['Number', 'Server', 'Username', 'Password'], sip: '97140000000@sip.rtc.elevenlabs.io' },
    Vapi: { copy: ['Server', 'Port', 'Username', 'Password', 'Number'], sip: '97140000000@your-id.sip.vapi.ai', back: true },
    Retell: { copy: ['Number', 'Termination URI', 'Username', 'Password'], sip: '97140000000@sip.retellai.com' },
    Autocalls: { copy: ['Number', 'Server', 'Username', 'Password'], sip: 'your-id.sip.livekit.cloud', back: true },
  };
  let at = 0, platform = '', who = '';

  const soft = s => s.replace('@', '@<wbr>').replace(/\.(?=(rtc|vapi|elevenlabs|retellai|livekit)\.)/g, '.<wbr>');      // a long address breaks between its parts
  function choose(name, tell = true) {
    if (name === platform || !PLATFORMS[name]) return;
    platform = name; const p = PLATFORMS[name];
    $$('[data-p]').forEach(e => { e.textContent = name; });
    $$('[data-sip]').forEach(e => { e.innerHTML = soft(p.sip); });
    $('[data-how]').textContent = p.back ? `Address from ${name}` : 'Its address';
    $$('[data-platform-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.platformPick === name)));
    $('.copy').innerHTML = p.copy.map(k => `<li><span>${k}${k === 'Number' ? ' (copies as digits)' : ''}</span><b>${k === 'Termination URI' ? 'sip.example.com:5060' : line[k]}</b><button type="button" aria-label="Copy the ${k.toLowerCase()}">Copy</button></li>`).join('');
    if (who === 'AI employee') answer(who);
    if (tell) dispatchEvent(new CustomEvent('platform', { detail: name }));
  }
  function answer(name) {
    who = name; const b = $$('[data-who]').find(x => x.dataset.who === name), end = $('.ends');
    $$('[data-who]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    end.replaceChild((b || end).querySelector('.face').cloneNode(true), $('.face', end));
    $('[data-name]').textContent = name;
    $('.ends [data-at]').innerHTML = b.dataset.at || soft(PLATFORMS[platform].sip);
    end.classList.remove('is-on'); void end.offsetWidth; end.classList.add('is-on');
    const live = $('.live'), robot = name === 'AI employee';
    live.classList.toggle('is-robot', robot);
    $('span', live).innerHTML = robot ? '<b>The robot picks up</b> and says hello.' : `<b>${name.split(' ')[0]}’s phone rings.</b> ${name.split(' ')[0]} may be busy with another customer.`;
    label();
  }
  function label() {
    back.disabled = at === 0;
    next.textContent = at < 4 ? 'Next' : who === 'AI employee' ? 'Follow the call' : 'Pick the robot';
  }
  function show(n, inside) {
    at = n;
    steps.forEach((b, i) => { i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); b.classList.toggle('is-done', i < n); });
    screens.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; });
    nav.forEach(b => { +b.dataset.go === (n === 2 ? 1 : n) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    root.classList.toggle('is-veiled', n === 0 && !$('.veil').hidden);
    now.innerHTML = `<b>${$('b', steps[n]).textContent}</b> ${$('span', steps[n]).textContent}`;
    label();
    if (inside) {                                                      // the button that was pressed has gone, so the new screen takes over
      screens[n].focus({ preventScroll: true });
      if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ block: 'start' });
    }
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) show(+b.dataset.go, main.contains(b));
    else if (b.dataset.platformPick) { choose(b.dataset.platformPick); show(2, true); }
    else if ('later' in b.dataset) { $('.veil').hidden = true; $('.offer').hidden = false; root.classList.remove('is-veiled'); $('.offer button').focus({ preventScroll: true }); }
    else if (b.dataset.who) answer(b.dataset.who);
    else if (b.closest('.copy')) { b.textContent = 'Copied'; b.classList.add('ok'); }
    else if (b === back) show(at - 1);
    else if (b === next) {
      if (at < 4) show(at + 1);
      else if (who !== 'AI employee') answer('AI employee');
      else document.querySelector('#one-call').closest('.part').scrollIntoView();
    }
  });
  addEventListener('platform', e => choose(e.detail, false));
  choose('ElevenLabs', false); show(0);
})();
