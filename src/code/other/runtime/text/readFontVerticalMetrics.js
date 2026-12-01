function readFontVerticalMetrics(i) {
  let e = finiteNumberOrNull(i.tables?.head?.unitsPerEm);
  let t = Math.max(1, e ?? finiteNumberOrNull(i.unitsPerEm) ?? 1e3);
  let r = i.tables?.os2;
  let a = i.tables?.hhea;
  let s = finiteNumberOrNull(r?.sTypoAscender);
  let o = finiteNumberOrNull(r?.sTypoDescender);
  let d = finiteNumberOrNull(r?.sTypoLineGap);
  let c = typeof r?.fsSelection == "number" ? (r.fsSelection & USE_TYPO_METRICS_FLAG) !== 0 : void 0;
  let f = finiteNumberOrNull(a?.ascender);
  let l = finiteNumberOrNull(a?.descender);
  let b = finiteNumberOrNull(a?.lineGap);
  return c === true && s != null && o != null && d != null
    ? {
        unitsPerEm: t,
        ascender: s,
        descender: o,
        lineGap: d,
        source: "os2-typo",
        typoAscender: s,
        typoDescender: o,
        typoLineGap: d,
        hheaAscender: f ?? void 0,
        hheaDescender: l ?? void 0,
        hheaLineGap: b ?? void 0,
        useTypoMetrics: c,
      }
    : f != null && l != null && b != null
      ? {
          unitsPerEm: t,
          ascender: f,
          descender: l,
          lineGap: 0,
          source: "hhea",
          typoAscender: s ?? void 0,
          typoDescender: o ?? void 0,
          typoLineGap: d ?? void 0,
          hheaAscender: f,
          hheaDescender: l,
          hheaLineGap: b,
          useTypoMetrics: c,
        }
      : {
          unitsPerEm: t,
          ascender: finiteNumberOrNull(i.ascender) ?? t,
          descender: finiteNumberOrNull(i.descender) ?? 0,
          lineGap: 0,
          source: "opentype-default",
          typoAscender: s ?? void 0,
          typoDescender: o ?? void 0,
          typoLineGap: d ?? void 0,
          hheaAscender: f ?? void 0,
          hheaDescender: l ?? void 0,
          hheaLineGap: b ?? void 0,
          useTypoMetrics: c,
        };
}
__name(readFontVerticalMetrics, "readFontVerticalMetrics");
