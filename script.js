// A/B test: add ?v=b to the address to see the second headline
if (new URLSearchParams(location.search).get('v') === 'b') {
  document.querySelectorAll('[data-b]').forEach(el => { el.innerHTML = el.dataset.b; });
}

// Before/after slider: a native range input drives one CSS variable.
const compare = document.querySelector('.compare');
const range = compare.querySelector('input');
range.addEventListener('input', () => {
  compare.classList.remove('peek');
  compare.style.setProperty('--pos', range.value);
});
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  compare.classList.add('peek'); // one-time hint: 96% -> 65% -> 96%
  observer.disconnect();
}, { threshold: 0.35 }).observe(compare);

// The form checks the answers, but isn’t connected yet: nothing leaves the page.
const form = document.getElementById('demo');
const summary = form.querySelector('.errors');
// Work emails only, as many B2B forms ask
const blocked = /@(gmail|yahoo|hotmail|outlook|icloud|proton|protonmail|aol|rediffmail|live)\.|\.edu$/i;
const rules = {
  firstname: v => v ? '' : 'Enter your full name',
  email: v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email address'
    : blocked.test(v) ? 'Please enter your company email address' : '',
  numemployees: v => v ? '' : 'Select your number of employees',
  phone: v => /^\+?[\d\s().-]+$/.test(v) && /^\d{7,20}$/.test(v.replace(/\D/g, '')) ? '' : 'Enter a phone number with 7 to 20 digits',
};

function check(name) {
  const input = form.elements[name];
  const message = rules[name](input.value.trim());
  input.setAttribute('aria-invalid', String(Boolean(message)));
  document.getElementById(`${name}-error`).textContent = message;
  return message;
}

// Re-check while typing, never on blur: a message appearing or clearing on blur
// shifts the layout mid-click and the submit click is lost.
for (const name in rules) {
  const input = form.elements[name];
  input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') check(name); });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const failed = Object.keys(rules).filter(check);
  summary.hidden = !failed.length;
  if (failed.length) {
    summary.innerHTML = `<p>Please fix ${failed.length === 1 ? 'this field' : `these ${failed.length} fields`}:</p>`
      + failed.map(name => `<a href="#${name}">${rules[name](form.elements[name].value.trim())}</a>`).join('');
    summary.focus();
    return;
  }
  form.innerHTML = '<div class="done" role="status" tabindex="-1"><h2>That all checks out</h2><p>This form isn’t connected yet, so nothing was sent or saved.</p></div>';
  form.firstElementChild.focus();
});
