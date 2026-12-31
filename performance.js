/* Local-only diagnostics: no queries or metrics leave this page. */
(() => {
  const root = document.documentElement;
  const metrics = { searches: [], renders: [], longTasks: [] };
  const publish = () => { root.dataset.performance = JSON.stringify(metrics); };
  for (const type of ['paint', 'largest-contentful-paint', 'longtask', 'layout-shift']) {
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (type === 'paint') metrics[entry.name] = Math.round(entry.startTime);
          if (type === 'largest-contentful-paint') metrics.lcp = Math.round(entry.startTime);
          if (type === 'longtask') metrics.longTasks.push(Math.round(entry.duration));
          if (type === 'layout-shift' && !entry.hadRecentInput) metrics.cls = (metrics.cls || 0) + entry.value;
        }
        publish();
      }).observe({ type, buffered: true });
    } catch {}
  }
  const originalSearch = searchLibrary;
  searchLibrary = function (...args) {
    const start = performance.now();
    const result = originalSearch(...args);
    metrics.searches.push(Number((performance.now() - start).toFixed(2)));
    metrics.searches = metrics.searches.slice(-20);
    publish();
    return result;
  };
  const originalRender = renderResults;
  renderResults = function (...args) {
    const start = performance.now();
    const result = originalRender(...args);
    metrics.renders.push(Number((performance.now() - start).toFixed(2)));
    metrics.renders = metrics.renders.slice(-20);
    publish();
    return result;
  };
  const loaded = () => setTimeout(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    metrics.navigation = nav && { ttfb: Math.round(nav.responseStart), domReady: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd) };
    metrics.resources = performance.getEntriesByType('resource').map(entry => ({ name: new URL(entry.name).pathname, ms: Math.round(entry.duration), transferred: entry.transferSize, decoded: entry.decodedBodySize }));
    publish();
  }, 0);
  if (document.readyState === 'complete') loaded(); else window.addEventListener('load', loaded, { once: true });
})();
