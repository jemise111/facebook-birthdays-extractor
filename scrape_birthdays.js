(async () => {
  // --- Scroll to bottom to trigger lazy loading of all months ---
  console.log('Scrolling to load all months...');
  await new Promise(resolve => {
    let lastHeight = 0;
    let unchanged = 0;

    const scroll = setInterval(() => {
      window.scrollBy(0, 3000);
      const newHeight = document.body.scrollHeight;

      if (newHeight === lastHeight) {
        unchanged++;
        if (unchanged >= 10) {
          clearInterval(scroll);
          console.log('Reached bottom, starting scrape...');
          resolve();
        }
      } else {
        unchanged = 0;
        lastHeight = newHeight;
      }
    }, 1200);
  });

  const parseDate = (text) => {
    const match = text.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d+)/i);
    return match ? [match[1], match[2]] : ['', ''];
  };

  // --- Part 1: Upcoming birthdays (date in aria-label, no tooltip needed) ---
  const upcomingLinks = [...document.querySelectorAll('a[aria-label*="birthday is"]')];
  const upcomingResults = upcomingLinks.flatMap(link => {
    const label = link.getAttribute('aria-label');
    const nameMatch = label.match(/^(.+?)'s birthday/i);
    const [month, day] = parseDate(label);
    if (nameMatch && month) {

      return [[nameMatch[1], month, day]];
    }
    return [];
  });
  // Deduplicate by name
  const seenNames = new Set(upcomingResults.map(([name]) => name));
  console.log(`Found ${upcomingResults.length} upcoming birthdays from aria-labels`);

  // --- Part 2: Monthly grid (date in tooltip) ---
  const spans = [...document.querySelectorAll('span.html-span')]
    .filter(s => s.querySelector('a[aria-label] svg[aria-label]'));

  const BATCH_SIZE = 50;
  console.log(`Found ${spans.length} avatars — processing in batches of ${BATCH_SIZE}`);

  const waitForTooltip = (span) => new Promise(resolve => {
    const existing = span.getAttribute('aria-describedby');
    if (existing) { resolve(existing); return; }

    const observer = new MutationObserver(() => {
      const id = span.getAttribute('aria-describedby');
      if (id) { observer.disconnect(); resolve(id); }
    });
    observer.observe(span, { attributes: true, attributeFilter: ['aria-describedby'] });
    setTimeout(() => { observer.disconnect(); resolve(null); }, 3000);
  });

  const processBatch = (batch) => Promise.all(batch.map(span => {
    const link = span.querySelector('a[aria-label]');
    const name = link?.getAttribute('aria-label');
    if (!name) return Promise.resolve(null);

    // Skip anyone already captured in Part 1
    if (seenNames.has(name)) return Promise.resolve(null);

    span.removeAttribute('aria-describedby');
    const tooltipPromise = waitForTooltip(span);

    for (const el of [span, link]) {
      el.dispatchEvent(new MouseEvent('pointerover',  { bubbles: true, cancelable: true }));
      el.dispatchEvent(new MouseEvent('pointerenter', { bubbles: false, cancelable: true }));
      el.dispatchEvent(new MouseEvent('mouseover',    { bubbles: true, cancelable: true }));
      el.dispatchEvent(new MouseEvent('mouseenter',   { bubbles: false, cancelable: true }));
    }

    return tooltipPromise.then(tooltipId => {
      if (!tooltipId) { console.warn(`No tooltip for: ${name}`); return null; }
      const tooltip = document.getElementById(tooltipId);
      const text = tooltip?.innerText?.trim();
      if (!text) return null;
      const [month, day] = parseDate(text);
      if (month) { return [name, month, day]; }
      return null;
    });
  }));

  const tooltipResults = [];
  for (let i = 0; i < spans.length; i += BATCH_SIZE) {
    const batch = spans.slice(i, i + BATCH_SIZE);
    console.log(`Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(spans.length / BATCH_SIZE)}...`);
    const batchResults = await processBatch(batch);
    tooltipResults.push(...batchResults.filter(Boolean));
    await new Promise(r => setTimeout(r, 500));
  }

  // --- Combine: upcoming first, then tooltip results ---
  const allResults = [...upcomingResults, ...tooltipResults];

  const csv = 'Name,Month,Day\n' + allResults
    .map(([name, month, day]) => `"${name.replace(/"/g,'""')}","${month}","${day}"`)
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'birthdays.csv';
  a.click();
  URL.revokeObjectURL(url);

  console.log(`\nDone! ${allResults.length} total birthdays (${upcomingResults.length} upcoming + ${tooltipResults.length} from grid) downloaded as birthdays.csv`);
})();
