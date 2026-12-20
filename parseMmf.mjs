// Single home for Schwab MMF page parsing.
const clean = s => s.replace(/<sup>[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'")
  .replace(/\s+/g, ' ').trim();

export function parseMmf(html) {
  const out = [];
  for (const t of html.match(/<table[\s\S]*?<\/table>/g) || []) {
    const cap = (t.match(/<caption[\s\S]*?<\/caption>/) || [''])[0].replace(/<span[\s\S]*?<\/span>/g, '');
    const category = clean(cap).replace(/Column headers.*$/, '').replace(/[\u00b2\u00b3\u00b9]/g, '').trim() || 'Money Market ETF';
    let yieldType = '', asOf = '';
    for (const tr of t.match(/<tr[\s\S]*?<\/tr>/g) || []) {
      const cells = (tr.match(/<t[hd][\s\S]*?<\/t[hd]>/g) || []).map(clean);
      if (/<th/.test(tr)) {
        const m = cells.join(' | ').match(/(7-day yield[^|]*?)\s+as of\s+(\d+\/\d+\/\d+)/i);
        if (m) { yieldType = m[1].trim(); asOf = m[2]; }
        continue;
      }
      const tk = cells[0]?.match(/\(\s*([A-Z]{4,5})\s*\)/);
      const y = cells[1]?.match(/([\d.]+)\s*%/);
      if (!tk || !y) continue;
      out.push({
        category,
        fund: cells[0].replace(/\s*\(\s*[A-Z]{4,5}\s*\)\*?/, '').replace(/\*$/, '').trim(),
        ticker: tk[1],
        yield: Math.round(parseFloat(y[1]) * 100) / 10000,
        yieldType, asOf, minInvest: cells[2], eligible: cells[3],
      });
    }
  }
  return out;
}
