// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Verdict is our own honest signal:
// REAL DEAL at 40%+ off, GOOD DEAL at 25-39%, ROUTINE below 25%.

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
const symbol = (d) => (d.currency === 'EUR' ? '€' : '$');
const money = (d, n) => `${symbol(d)}${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const verdict = (d) => {
  const p = percentOff(d);
  if (p >= 40) return { label: 'REAL DEAL', cls: 'real' };
  if (p >= 25) return { label: 'GOOD DEAL', cls: 'good' };
  return { label: 'ROUTINE', cls: 'routine' };
};
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const initials = (s) => s.split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const perLabel = (d) => (d.per ? ` /${d.per}` : '');
const save = (d) => money(d, d.was - d.price);

export function dealCard(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="badge" aria-hidden="true">${escape(initials(d.store))}</div>
  <div class="card-body">
    <div class="card-top">
      <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
      <span class="verdict ${v.cls}">${v.label}</span>
    </div>
    <p class="tagline">${escape(d.blurb)}</p>
    <dl class="specs">
      <div><dt>Store</dt><dd>${escape(d.store)}</dd></div>
      <div><dt>Category</dt><dd>${escape(d.category)}</dd></div>
      <div><dt>Checked</dt><dd>${day(d.checked)}</dd></div>
    </dl>
    <p class="price-row">
      <span class="price">${money(d, d.price)}${perLabel(d)}</span>
      <s class="was">${money(d, d.was)}${perLabel(d)}</s>
      <span class="off">-${percentOff(d)}%</span>
      <span class="save">save ${save(d)}</span>
    </p>
    <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View deal at ${escape(d.store)} &rarr;</a>
    <span class="source">Read in: ${escape(d.source)}</span></p>
  </div>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches. Clear the search or loosen a filter.</p>';
  return deals.map(dealCard).join('');
}

export function listPage(deals, state, meta) {
  return `<section class="hero">
  <h1>Black Friday deals, checked by hand</h1>
  <p>${meta.count} real deals from ${meta.stores} stores, every price checked on 28 Nov 2026. No inflated “was” prices, no placeholders — and a verdict on whether each one is really a deal.</p>
</section>
<section class="stats" aria-label="Board totals">
  <div><strong>${meta.count}</strong><span>deals</span></div>
  <div><strong>${meta.real}</strong><span>real deals</span></div>
  <div><strong>${meta.stores}</strong><span>stores</span></div>
  <div><strong>-${meta.biggest}%</strong><span>biggest cut</span></div>
</section>
<section class="controls">
  <label>Search <input id="q" type="search" placeholder="Try “OLED”, “Dyson”, “PS5”…" value="${escape(state.q)}"></label>
  <label>Category <select id="category">${state.categoryOptions}</select></label>
  <label>Store <select id="store">${state.storeOptions}</select></label>
  <label>Discount <select id="discount">
    <option value="0"${state.minDiscount === 0 ? ' selected' : ''}>Any discount</option>
    <option value="25"${state.minDiscount === 25 ? ' selected' : ''}>25% off or more</option>
    <option value="40"${state.minDiscount === 40 ? ' selected' : ''}>40% off or more</option>
    <option value="50"${state.minDiscount === 50 ? ' selected' : ''}>50% off or more</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount first</option>
    <option value="price-asc"${state.sort === 'price-asc' ? ' selected' : ''}>Lowest price first</option>
    <option value="price-desc"${state.sort === 'price-desc' ? ' selected' : ''}>Highest price first</option>
    <option value="save"${state.sort === 'save' ? ' selected' : ''}>Biggest saving first</option>
  </select></label>
</section>
<p class="result-count" id="count">${deals.length} deal${deals.length === 1 ? '' : 's'} shown</p>
<div class="cards" id="cards">${rows(deals)}</div>`;
}

export function dealPage(d, siblings) {
  const v = verdict(d);
  const why =
    percentOff(d) >= 40
      ? `At ${percentOff(d)}% off the list price, this clears our real-deal bar: a deep cut on a named product at a named store, with the price checked today.`
      : percentOff(d) >= 25
        ? `At ${percentOff(d)}% off, this is a solid saving, but not the deepest cut on the board — check the real deals above it before you buy.`
        : `At ${percentOff(d)}% off, this is a routine sale: a genuine discount, but the kind this product sees often.`;
  const same = siblings.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="card detail">
  <div class="badge big" aria-hidden="true">${escape(initials(d.store))}</div>
  <div class="card-body">
    <div class="card-top">
      <h1>${escape(d.title)}</h1>
      <span class="verdict ${v.cls}">${v.label}</span>
    </div>
    <p class="tagline">${escape(d.blurb)}</p>
    <dl class="specs">
      <div><dt>Store</dt><dd>${escape(d.store)}</dd></div>
      <div><dt>Category</dt><dd>${escape(d.category)}</dd></div>
      <div><dt>Checked</dt><dd>${day(d.checked)}</dd></div>
      <div><dt>Read in</dt><dd>${escape(d.source)}</dd></div>
    </dl>
    <p class="price-row big">
      <span class="price">${money(d, d.price)}${perLabel(d)}</span>
      <s class="was">${money(d, d.was)}${perLabel(d)}</s>
      <span class="off">-${percentOff(d)}%</span>
      <span class="save">you save ${save(d)}</span>
    </p>
    ${d.condition ? `<p class="condition">Condition: ${escape(d.condition)}</p>` : ''}
    <p class="why"><strong>Is it really a deal?</strong> ${why}</p>
    <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} &rarr;</a></p>
  </div>
</article>
${same.length ? `<section class="siblings"><h2>More in ${escape(d.category)}</h2><div class="cards">${same.map(dealCard).join('')}</div></section>` : ''}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export { percentOff, verdict, money };
