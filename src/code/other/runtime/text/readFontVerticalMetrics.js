function readFontVerticalMetrics(i) {
  let e = finiteNumberOrNull(i.tables?.head?.unitsPerEm);
  let t = Math.max(1, e ?? finiteNumberOrNull(i.unitsPerEm) ?? 1e3);
  let os2 = i.tables?.os2;
  let hhea = i.tables?.hhea;
  let s = finiteNumberOrNull(os2?.sTypoAscender);
  let o = finiteNumberOrNull(os2?.sTypoDescender);
  let d = finiteNumberOrNull(os2?.sTypoLineGap);
  let c = typeof os2?.fsSelection == "number" ? (os2.fsSelection & USE_TYPO_METRICS_FLAG) !== 0 : void 0;
  let f = finiteNumberOrNull(hhea?.ascender);
  let l = finiteNumberOrNull(hhea?.descender);
  let b = finiteNumberOrNull(hhea?.lineGap);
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
