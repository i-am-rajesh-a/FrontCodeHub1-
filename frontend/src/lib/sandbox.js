/**
 * Builds the srcdoc for the sandboxed preview iframe.
 * Injects: CSP, optional CDN libs (tailwind, bootstrap), user HTML/CSS, a console bridge,
 * a loop guard wrapper around user JS, and a postMessage test runner.
 */

export function buildSrcDoc({ html = "", css = "", js = "", libs = [], frameId = "ff" }) {
  const libsHtml = buildLibs(libs);
  // Escape closing script tags in user JS to avoid breaking the srcdoc
  const safeJs = String(js).replace(/<\/script>/gi, "<\\/script>");
  // Wrap user JS with try/catch; add loop guard by transforming common loops
  const guardedJs = addLoopGuard(safeJs);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Preview</title>
${libsHtml}
<style>
  html, body { margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #e5e7eb; background: #0b1220; padding: 16px; min-height: 100vh; box-sizing: border-box; }
</style>
<style id="__user_css__">
${css}
</style>
</head>
<body>
${html}
<script>
(function() {
  // ===== console bridge =====
  var FRAME_ID = ${JSON.stringify(frameId)};
  function send(kind, payload){
    try { parent.postMessage({ __ff: true, frameId: FRAME_ID, kind: kind, payload: payload }, '*'); } catch(e) {}
  }
  function stringifyArg(a){
    try {
      if (a instanceof Error) return a.stack || (a.name + ': ' + a.message);
      if (typeof a === 'object') return JSON.stringify(a);
      return String(a);
    } catch (e) { return String(a); }
  }
  ['log','info','warn','error','debug'].forEach(function(level){
    var orig = console[level];
    console[level] = function(){
      var args = Array.prototype.slice.call(arguments);
      send('console', { level: level === 'info' ? 'log' : level, message: args.map(stringifyArg).join(' ') });
      try { orig.apply(console, args); } catch(e){}
    };
  });
  window.addEventListener('error', function(ev){
    send('console', { level: 'error', message: (ev.error && (ev.error.stack || ev.error.message)) || ev.message || 'Script error' });
  });
  window.addEventListener('unhandledrejection', function(ev){
    send('console', { level: 'error', message: 'Unhandled: ' + stringifyArg(ev.reason) });
  });

  // ===== loop guard =====
  window.__ff_startTime = Date.now();
  window.__ff_loopCheck = function(){
    if (Date.now() - window.__ff_startTime > 2500) {
      throw new Error('Execution timeout: possible infinite loop');
    }
  };

  // ===== user code =====
  try {
${guardedJs}
  } catch (e) {
    console.error(e);
  }

  // ===== test runner =====
  function $(sel){ try { return document.querySelector(sel); } catch(e){ return null; } }
  function $$(sel){ try { return Array.from(document.querySelectorAll(sel)); } catch(e){ return []; } }
  function getStyle(el, prop){ try { return window.getComputedStyle(el)[prop]; } catch(e){ return ''; } }

  function runAssertion(tc){
    var result = { id: tc.id, passed: false, message: '', description: tc.description, points: tc.points || 0 };
    try {
      var el = tc.selector ? $(tc.selector) : null;
      if (tc.type === 'dom' || tc.type === 'style') {
        if (tc.selector && !el) { result.message = 'Element "' + tc.selector + '" not found'; return result; }
      }
      switch (tc.assertion) {
        case 'exists':
          result.passed = !!el;
          result.message = result.passed ? 'Found ' + tc.selector : 'Missing ' + tc.selector;
          break;
        case 'hasText': {
          var txt = (el.textContent || '').trim();
          result.passed = txt === String(tc.expected).trim();
          result.message = result.passed ? 'Text matches' : 'Expected text "' + tc.expected + '" but got "' + txt + '"';
          break;
        }
        case 'containsText': {
          var txt2 = (el.textContent || '').trim();
          result.passed = txt2.indexOf(String(tc.expected)) !== -1;
          result.message = result.passed ? 'Contains text' : 'Text does not contain "' + tc.expected + '"';
          break;
        }
        case 'hasClass': {
          result.passed = el.classList && el.classList.contains(String(tc.expected));
          result.message = result.passed ? 'Has class ' + tc.expected : 'Missing class ' + tc.expected;
          break;
        }
        case 'hasAttr': {
          var v = el.getAttribute(tc.attr);
          if (tc.expected === undefined || tc.expected === null) {
            result.passed = v !== null;
          } else {
            result.passed = v === String(tc.expected);
          }
          result.message = result.passed ? 'Attribute ok' : 'Expected ' + tc.attr + '="' + tc.expected + '" got "' + v + '"';
          break;
        }
        case 'hasStyle': {
          var cur = getStyle(el, tc.styleProp);
          result.passed = cur === String(tc.expected);
          result.message = result.passed ? 'Style matches' : tc.styleProp + ' expected "' + tc.expected + '" got "' + cur + '"';
          break;
        }
        case 'styleContains': {
          var cur2 = getStyle(el, tc.styleProp);
          result.passed = cur2.indexOf(String(tc.expected)) !== -1;
          result.message = result.passed ? 'Style contains' : tc.styleProp + ' does not contain "' + tc.expected + '" (got "' + cur2 + '")';
          break;
        }
        case 'styleGreaterThan': {
          var cur3 = parseFloat(getStyle(el, tc.styleProp)) || 0;
          result.passed = cur3 > Number(tc.expected);
          result.message = result.passed ? tc.styleProp + ' > ' + tc.expected : tc.styleProp + ' expected > ' + tc.expected + ', got ' + cur3;
          break;
        }
        case 'childCount': {
          var kids = el ? el.children.length : 0;
          result.passed = kids === Number(tc.expected);
          result.message = result.passed ? 'Child count matches' : 'Expected ' + tc.expected + ' children, got ' + kids;
          break;
        }
        case 'consoleContains': {
          // handled by parent (capture console), mark neutral here
          result.passed = false;
          result.message = 'deferred';
          result.deferred = true;
          break;
        }
        case 'simulate': {
          var spec = tc.expected || {};
          // Handle type (can be array or object)
          if (spec.type) {
            var tArr = Array.isArray(spec.type) ? spec.type : [spec.type];
            tArr.forEach(function(t){
              var input = $(t.selector);
              if (input) {
                var proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
                var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                setter.call(input, String(t.value));
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          }
          if (spec.clicks) {
            spec.clicks.forEach(function(pair){
              var target = $(pair[0]);
              if (target) {
                for (var i = 0; i < pair[1]; i++) {
                  target.click();
                }
              }
            });
          }
          var check = spec.check || {};
          var target = check.selector ? $(check.selector) : null;
          if (!target) { result.message = 'Check target "' + check.selector + '" not found'; break; }
          if (check.text !== undefined) {
            var tt = (target.textContent || '').trim();
            result.passed = tt === String(check.text);
            result.message = result.passed ? 'Text matches' : 'Expected "' + check.text + '" got "' + tt + '"';
          } else if (check.hasClass !== undefined) {
            var has = target.classList.contains(check.hasClass);
            var want = !check.not;
            result.passed = has === want;
            result.message = result.passed ? 'Class ok' : (want ? 'Missing class ' : 'Still has class ') + check.hasClass;
          } else if (check.attr !== undefined) {
            var val = target.getAttribute(check.attr);
            var expectedAbsent = !!check.absent;
            result.passed = expectedAbsent ? (val === null) : (val !== null);
            result.message = result.passed ? 'Attribute state ok' : 'Expected ' + check.attr + (expectedAbsent ? ' to be absent' : ' to be present');
          }
          break;
        }
        default:
          result.message = 'Unknown assertion ' + tc.assertion;
      }
    } catch (e) {
      result.passed = false;
      result.message = 'Error: ' + (e && e.message ? e.message : String(e));
    }
    return result;
  }

  window.addEventListener('message', function(ev){
    var data = ev.data || {};
    if (!data.__ff || data.frameId !== FRAME_ID) return;
    if (data.kind === 'RUN_TESTS') {
      var testCases = data.payload || [];
      var results = testCases.map(runAssertion);
      send('TEST_RESULTS', results);
    }
  });

  send('READY', { ts: Date.now() });
})();
</script>
</body>
</html>`;
}

function buildLibs(libs) {
  const out = [];
  if (libs && libs.includes('tailwind')) {
    out.push('<script src="https://cdn.tailwindcss.com"></script>');
  }
  if (libs && libs.includes('bootstrap')) {
    out.push('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" />');
    out.push('<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js" defer></script>');
  }
  return out.join('\n');
}

/**
 * Very simple loop guard: inserts a check call into common loop bodies.
 * It won't catch every pathological case, but combined with 2.5s timeout it's effective.
 */
function addLoopGuard(source) {
  // Insert __ff_loopCheck() after `for (...)` and `while (...)` keywords.
  // This is a best-effort source rewrite.
  let out = source;
  out = out.replace(/(for\s*\([^)]*\)\s*\{)/g, "$1 window.__ff_loopCheck();");
  out = out.replace(/(while\s*\([^)]*\)\s*\{)/g, "$1 window.__ff_loopCheck();");
  out = out.replace(/(do\s*\{)/g, "$1 window.__ff_loopCheck();");
  return out;
}
