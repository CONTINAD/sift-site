// Runs before anything is painted. The page can be read and pressed before its script has arrived, so keep what was pressed and carry it out later.
(function () {
  if (location.hash.indexOf('#/m/') === 0 || /^#\/(trade(\/|$)|beat\/)/.test(location.hash)) document.documentElement.classList.add('other')
  // this device has a machine of its own: don't show the starting one while it loads
  else try { if (localStorage.getItem('sift:mine')) document.documentElement.classList.add('mine') } catch (e) {}
  var on = true, lit = false, press = null, picks = [], swipe = null, from = null, later = null
  function name(e) { return e.tagName + '|' + (e.getAttribute('aria-label') || e.textContent || '').trim() }
  function control(t) { return t && t.closest ? t.closest('button,select') : null }
  function drop() { if (press) press.el.removeAttribute('data-wait'); press = null }
  document.addEventListener('click', function (e) {
    if (!on) return; var b = control(e.target); if (!b || b.tagName !== 'BUTTON') return
    // the last press counts; pressing the same thing twice is still one press
    e.preventDefault(); drop(); press = { el: b, name: name(b) }; b.setAttribute('data-wait', '')
  }, true)
  document.addEventListener('change', function (e) { if (on && e.target.tagName === 'SELECT') { picks = picks.filter(function (p) { return p.el !== e.target }); picks.push({ el: e.target, name: name(e.target), v: e.target.value }) } }, true)
  // a ring turned on the painted picture, before the real one is there
  document.addEventListener('pointerdown', function (e) { if (lit || control(e.target)) return; var s = document.querySelector('.hero .scene'), r = s && s.getBoundingClientRect(); if (r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) from = { x: e.clientX, y: e.clientY } }, true)
  document.addEventListener('pointerup', function (e) { if (!from) return; var dx = e.clientX - from.x; if (Math.abs(dx) < Math.abs(e.clientY - from.y)) dx = 0; var s = { x: from.x, y: from.y, dx: dx }; from = null; if (!lit) swipe = s; else if (later) { later(s); later = null } }, true)
  document.addEventListener('pointercancel', function () { from = null }, true)
  function find(p) { if (p.el.isConnected) return p.el; return [].slice.call(document.querySelectorAll('button,select')).filter(function (e) { return name(e) === p.name })[0] }
  window.early = {
    ready: function () { if (!on) return; on = false; picks.forEach(function (p) { var e = find(p); if (e) { e.value = p.v; e.dispatchEvent(new Event('change', { bubbles: true })) } }); var p = press, e = p && find(p); if (p) p.el.removeAttribute('data-wait'); press = null; if (e) e.click() },
    lit: function (turn) { if (lit) return; lit = true; if (swipe) turn(swipe); swipe = null; if (from) later = turn }   // a swipe can still be under way when the real rings arrive
  }
})()
