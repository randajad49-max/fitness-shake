// Tiny DOM helpers shared by all screens.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else if (key === 'html') el.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, value);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(el, child);
    else el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/** Append children, skipping null/false (native append would print "null"). */
export function add(el, ...children) {
  append(el, children);
  return el;
}

/** Replace an element's content, skipping null/false children. */
export function fill(el, ...children) {
  clear(el);
  append(el, children);
  return el;
}

/** A group of choice chips. `options` = [{value, label}]. Calls onChange(value). */
export function choices(options, selected, onChange, { equal = false, multi = false } = {}) {
  const wrap = h('div', { class: equal ? 'choices equal' : 'choices', role: multi ? 'group' : 'radiogroup' });
  const isOn = (v) => (multi ? selected.includes(v) : selected === v);
  for (const opt of options) {
    const btn = h('button', {
      type: 'button', class: 'choice', 'aria-pressed': String(isOn(opt.value)),
      onclick: () => {
        if (multi) {
          const next = isOn(opt.value) ? selected.filter((v) => v !== opt.value) : [...selected, opt.value];
          selected = next;
        } else {
          selected = opt.value;
        }
        wrap.querySelectorAll('.choice').forEach((b, i) => b.setAttribute('aria-pressed', String(isOn(options[i].value))));
        onChange(selected);
      },
    }, opt.label);
    wrap.append(btn);
  }
  return wrap;
}

let toastTimer = null;
export function toast(text, ms = 2500) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), ms);
}

/** Run an async action with a loading state on the button. */
export async function withLoading(btn, action) {
  btn.classList.add('is-loading');
  btn.disabled = true;
  try {
    return await action();
  } finally {
    btn.classList.remove('is-loading');
    btn.disabled = false;
  }
}
