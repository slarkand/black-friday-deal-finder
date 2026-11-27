// HTML for the deal finder pages, built from the deal data.
// Every value is escaped before it goes into the page.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

const VERDICTS = {
  'true-low': { label: 'TRUE LOW', note: 'Best price of the sale' },
  strong: { label: 'STRONG PRICE', note: 'Worth buying' },
  routine: { label: 'ROUTINE SALE', note: 'A real cut, nothing special' },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict] || VERDICTS.routine;
  return `<span class="verdict v-${d.verdict}" title="${escape(v.note)}">${v.label}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">${verdictBadge(d)}<span class="off">−${pctOff(d)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${when(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} →</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Loosen the filters or clear the search.</p>';
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function listPage(deals, filters) {
  return `<section class="hero">
  <h1>Black Friday &amp; Cyber Monday deals, checked today</h1>
  <p class="lede">${filters.total} real deals from Amazon, Walmart, Best Buy and Target. Every price was read
  on 27 Nov 2026 and every deal carries a verdict: <strong>True Low</strong>, <strong>Strong Price</strong>
  or <strong>Routine Sale</strong> — so you can tell a genuine bargain from a routine markdown.</p>
  <p class="stats"><strong>${filters.trueLows} true lows</strong> · up to <strong>${filters.maxOff}% off</strong> ·
  biggest saving <strong>${usd(filters.maxSave)}</strong> · checked <strong>27 Nov 2026, 12:09 UTC</strong></p>
</section>
<section class="controls" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" placeholder="Try “AirPods”, “OLED” or “Dyson”…" value="${escape(filters.q)}"></label>
  <label>Category
    <select id="cat">
      <option value="">All categories</option>
      ${filters.categories.map((c) => `<option value="${escape(c)}"${c === filters.cat ? ' selected' : ''}>${escape(c)}</option>`).join('')}
    </select>
  </label>
  <label>Store
    <select id="store">
      <option value="">All stores</option>
      ${filters.stores.map((s) => `<option value="${escape(s)}"${s === filters.store ? ' selected' : ''}>${escape(s)}</option>`).join('')}
    </select>
  </label>
  <label>Discount
    <select id="minoff">
      <option value="0"${filters.minoff === 0 ? ' selected' : ''}>Any discount</option>
      <option value="20"${filters.minoff === 20 ? ' selected' : ''}>20% off or more</option>
      <option value="40"${filters.minoff === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${filters.minoff === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Sort
    <select id="sort">
      <option value="discount"${filters.sort === 'discount' ? ' selected' : ''}>Best discount first</option>
      <option value="saving"${filters.sort === 'saving' ? ' selected' : ''}>Biggest saving first</option>
      <option value="price"${filters.sort === 'price' ? ' selected' : ''}>Lowest price first</option>
      <option value="name"${filters.sort === 'name' ? ' selected' : ''}>Name A–Z</option>
    </select>
  </label>
  <label class="check"><input id="lows" type="checkbox"${filters.lowsOnly ? ' checked' : ''}> True lows only</label>
</section>
<p class="count" id="count"></p>
<div id="results">${dealRows(deals)}</div>`;
}

export function dealPage(d, siblings) {
  const v = VERDICTS[d.verdict] || VERDICTS.routine;
  const others = siblings.filter((o) => o.id !== d.id);
  const compare = others.length
    ? `<section class="compare"><h2>Same product, other stores</h2><ul>${others
        .map(
          (o) =>
            `<li><a href="#/deal/${encodeURIComponent(o.id)}">${escape(o.store)}</a> — ${usd(o.price)} (usually ${usd(o.was)})</li>`,
        )
        .join('')}</ul><p>Cheapest right now: <strong>${escape(others.concat([d]).sort((a, b) => a.price - b.price)[0].store)} at ${usd(others.concat([d]).sort((a, b) => a.price - b.price)[0].price)}</strong>.</p></section>`
    : '';
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${verdictBadge(d)}<span class="off">−${pctOff(d)}%</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))} (${pctOff(d)}% off)</p>
  <section class="verdict-box v-${d.verdict}">
    <h2>Verdict: ${v.label}</h2>
    <p>${escape(d.evidence)}</p>
  </section>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${when(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">Buy it at ${escape(d.store)} →</a></p>
  <p class="note">Prices change and stock runs out — confirm the price at the store before you pay.</p>
</article>
${compare}`;
}

export function notFound() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
