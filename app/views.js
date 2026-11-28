// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Verdict is our own honest signal:
// REAL DEAL at 40%+ off, GOOD DEAL at 25-39%, ROUTINE below 25%.

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
const symbol = (d) => (d.currency === 'EUR' ? '€' : d.currency === 'CNY' ? '¥' : '$');
const money = (d, n) => `${symbol(d)}${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const verdict = (d) => {
  const p = percentOff(d);
  if (p >= 40) return { label: 'REAL DEAL', cls: 'real' };
  if (p >= 25) return { label: 'GOOD DEAL', cls: 'good' };
  return { label: 'ROUTINE', cls: 'routine' };
};
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const shortDay = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const initials = (s) => s.split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const THEMES = ['ocean', 'indigo', 'pine', 'amber'];
const themeFor = (s) => THEMES[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % THEMES.length];
const perLabel = (d) => (d.per ? ` /${d.per}` : '');
const save = (d) => money(d, d.was - d.price);

export function dealCard(d) {
  const v = verdict(d);
  const p = percentOff(d);
  return `<article class="card theme-${themeFor(d.store)}">
  <div class="card-top">
    <div class="brand-group">
      <span class="badge" aria-hidden="true">${escape(initials(d.store))}</span>
      <div class="brand-text">
        <div class="brand-row1"><span class="vendor-name">${escape(d.store)}</span></div>
        <div class="brand-row2"><span class="region-text">${escape(d.category)}</span><span class="meta-dot">·</span><span class="route-badge">Checked ${escape(shortDay(d.checked))}</span></div>
      </div>
    </div>
    <span class="verdict ${v.cls}"><i class="dot" aria-hidden="true"></i>${v.label}</span>
  </div>
  <div class="title-wrap"><h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2></div>
  <p class="tagline">${escape(d.blurb)}</p>
  <div class="spec-strip tabular">
    <div class="spec-pill"><strong class="spec-val">-${p}%</strong><span class="spec-label">discount</span></div>
    <div class="spec-pill"><strong class="spec-val">${d.was > d.price ? `save ${save(d)}` : d.per ? `per ${escape(d.per)}` : 'one-time'}</strong><span class="spec-label">${d.was > d.price ? 'you save' : 'billing'}</span></div>
    <div class="spec-pill"><strong class="spec-val">${escape(d.store)}</strong><span class="spec-label">store</span></div>
    <div class="spec-pill"><strong class="spec-val">${escape(shortDay(d.checked))}</strong><span class="spec-label">checked</span></div>
  </div>
  <div class="card-foot">
    <div class="price-group">
      <div class="price-main tabular"><span class="price-num">${money(d, d.price)}</span>${d.per ? `<span class="price-unit">/${escape(d.per)}</span>` : ''}<span class="off-tag">-${p}%</span></div>
      <div class="price-sub">${d.was > d.price ? `<s>${money(d, d.was)}${perLabel(d)}</s><span class="recurring-tag">save ${save(d)}</span>` : `<span class="recurring-tag">flat price, no markup</span>`}</div>
    </div>
    <div class="action-group"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener"><span>View deal at ${escape(d.store)}</span><span class="chev" aria-hidden="true">›</span></a>
    <span class="source">Read in: ${escape(d.source)}</span></div>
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
  <p>${meta.count} real deals from ${meta.stores} stores, every price checked on 28–29 Nov 2026. No inflated “was” prices, no placeholders — and a verdict on whether each one is really a deal.</p>
</section>
<section class="stats" aria-label="Board totals">
  <div><strong>${meta.count}</strong><span>deals</span></div>
  <div><strong>${meta.real}</strong><span>real deals</span></div>
  <div><strong>${meta.stores}</strong><span>stores</span></div>
  <div><strong>-${meta.biggest}%</strong><span>biggest cut</span></div>
</section>
<section class="controls">
  <label>Search <input id="q" type="search" placeholder="Try “OLED”, “Dyson”, “VPN07”…" value="${escape(state.q)}"></label>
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
    percentOff(d) === 0
      ? `No discount off the list price — this one earns its place on the board on the flat price alone: cheap for what it is, checked today.`
      : percentOff(d) >= 40
      ? `At ${percentOff(d)}% off the list price, this clears our real-deal bar: a deep cut on a named product at a named store, with the price checked today.`
      : percentOff(d) >= 25
        ? `At ${percentOff(d)}% off, this is a solid saving, but not the deepest cut on the board — check the real deals above it before you buy.`
        : `At ${percentOff(d)}% off, this is a routine sale: a genuine discount, but the kind this product sees often.`;
  const same = siblings.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="card detail theme-${themeFor(d.store)}">
  <div class="card-top">
    <div class="brand-group">
      <span class="badge big" aria-hidden="true">${escape(initials(d.store))}</span>
      <div class="brand-text">
        <div class="brand-row1"><span class="vendor-name">${escape(d.store)}</span></div>
        <div class="brand-row2"><span class="region-text">${escape(d.category)}</span><span class="meta-dot">·</span><span class="route-badge">Checked ${escape(shortDay(d.checked))}</span></div>
      </div>
    </div>
    <span class="verdict ${v.cls}"><i class="dot" aria-hidden="true"></i>${v.label}</span>
  </div>
  <div class="title-wrap"><h1>${escape(d.title)}</h1></div>
  <p class="tagline">${escape(d.blurb)}</p>
  <div class="spec-strip tabular">
    <div class="spec-pill"><strong class="spec-val">-${percentOff(d)}%</strong><span class="spec-label">discount</span></div>
    <div class="spec-pill"><strong class="spec-val">${d.was > d.price ? `save ${save(d)}` : d.per ? `per ${escape(d.per)}` : 'one-time'}</strong><span class="spec-label">${d.was > d.price ? 'you save' : 'billing'}</span></div>
    <div class="spec-pill"><strong class="spec-val">${escape(d.store)}</strong><span class="spec-label">store</span></div>
    <div class="spec-pill"><strong class="spec-val">${escape(shortDay(d.checked))}</strong><span class="spec-label">checked</span></div>
  </div>
  <div class="card-foot">
    <div class="price-group">
      <div class="price-main big tabular"><span class="price-num">${money(d, d.price)}</span>${d.per ? `<span class="price-unit">/${escape(d.per)}</span>` : ''}<span class="off-tag">-${percentOff(d)}%</span></div>
      <div class="price-sub">${d.was > d.price ? `<s>${money(d, d.was)}${perLabel(d)}</s><span class="recurring-tag">you save ${save(d)}</span><span>Read in: ${escape(d.source)}</span>` : `<span class="recurring-tag">flat price, no markup</span><span>Read in: ${escape(d.source)}</span>`}</div>
    </div>
    <div class="action-group"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener"><span>Buy it at ${escape(d.store)}</span><span class="chev" aria-hidden="true">›</span></a></div>
  </div>
  ${d.condition ? `<p class="condition">Condition: ${escape(d.condition)}</p>` : ''}
  <p class="why"><strong>Is it really a deal?</strong> ${why}</p>
</article>
${same.length ? `<section class="siblings"><h2>More in ${escape(d.category)}</h2><div class="cards">${same.map(dealCard).join('')}</div></section>` : ''}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export { percentOff, verdict, money };
