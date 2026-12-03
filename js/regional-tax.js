// Data-driven tax calculator. Each page defines window.TAX before loading this file.
document.addEventListener('DOMContentLoaded', () => {
  const T = window.TAX, $ = id => document.getElementById(id);
  const fmt = n => Number(n).toLocaleString(T.locale, { style: 'currency', currency: T.currency });
  const sel = $('rateSelect'), custom = $('customRate'), customGroup = $('customRateGroup');
  T.rates.forEach((r, i) => sel.add(new Option(`${r.label} (${+r.rate.toFixed(3)}%)`, i)));
  sel.add(new Option('Custom rate…', 'custom'));
  sel.value = T.defaultIndex || 0;
  sel.addEventListener('change', () => { customGroup.style.display = sel.value === 'custom' ? 'block' : 'none'; run(); });
  function run() {
    const amount = parseFloat($('amountInput').value);
    if (isNaN(amount) || amount < 0) { $('resultsSection').style.display = 'none'; return; }
    const rate = sel.value === 'custom' ? parseFloat(custom.value) : T.rates[+sel.value].rate;
    if (isNaN(rate) || rate < 0) { $('resultsSection').style.display = 'none'; return; }
    const remove = document.querySelector('input[name="taxMode"]:checked').value === 'remove';
    const net = remove ? amount / (1 + rate / 100) : amount;
    const gross = remove ? amount : amount * (1 + rate / 100);
    $('resNet').textContent = fmt(net);
    $('resGross').textContent = fmt(gross);
    $('resTax').textContent = fmt(gross - net);
    $('resRate').textContent = (+rate.toFixed(3)) + '%';
    $('resultsSection').style.display = 'block';
  }
  ['amountInput', 'customRate'].forEach(id => $(id).addEventListener('input', run));
  document.querySelectorAll('input[name="taxMode"]').forEach(r => r.addEventListener('change', run));
  $('copyResultBtn').addEventListener('click', () => {
    const t = `Net: ${$('resNet').textContent}\nTax (${$('resRate').textContent}): ${$('resTax').textContent}\nGross: ${$('resGross').textContent}`;
    navigator.clipboard.writeText(t).then(() => typeof showToast === 'function' && showToast('Copied!'));
  });
});
