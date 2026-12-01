// Number and time formatting helpers.
(function (PP) {
  const NAMES = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion',
    'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion'];

  // fmt(1234.5) -> "1,234"; fmt(2.5e9) -> "2.500 billion"; fmt(3.2, 1) -> "3.2"
  PP.fmt = function (n, decimals) {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + PP.fmt(-n, decimals);
    if (n < 1e6) {
      const d = decimals && n < 1000 ? decimals : 0;
      const v = d ? Math.floor(n * 10 ** d) / 10 ** d : Math.floor(n);
      return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
    }
    const exp = Math.floor(Math.log10(n) / 3) * 3;
    const idx = exp / 3 - 2;
    if (idx < NAMES.length) return (n / 10 ** exp).toFixed(3) + ' ' + NAMES[idx];
    return n.toExponential(3).replace('e+', 'e');
  };

  PP.fmtTime = function (s) {
    s = Math.max(0, Math.ceil(s));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60), r = s % 60;
    if (m < 60) return m + 'm ' + String(r).padStart(2, '0') + 's';
    const h = Math.floor(m / 60);
    return h + 'h ' + String(m % 60).padStart(2, '0') + 'm';
  };

  PP.rand = (a, b) => a + Math.random() * (b - a);
  PP.pick = arr => arr[Math.floor(Math.random() * arr.length)];
})(globalThis.PP = globalThis.PP || {});
