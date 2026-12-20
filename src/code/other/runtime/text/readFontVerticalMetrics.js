function readFontVerticalMetrics(font) {
  let headUnitsPerEm = finiteNumberOrNull(font.tables?.head?.unitsPerEm);
  let unitsPerEm = Math.max(1, headUnitsPerEm ?? finiteNumberOrNull(font.unitsPerEm) ?? 1e3);
  let os2 = font.tables?.os2;
  let hhea = font.tables?.hhea;
  let typoAscender = finiteNumberOrNull(os2?.sTypoAscender);
  let typoDescender = finiteNumberOrNull(os2?.sTypoDescender);
  let typoLineGap = finiteNumberOrNull(os2?.sTypoLineGap);
  let useTypoMetrics = typeof os2?.fsSelection == "number" ? (os2.fsSelection & USE_TYPO_METRICS_FLAG) !== 0 : void 0;
  let hheaAscender = finiteNumberOrNull(hhea?.ascender);
  let hheaDescender = finiteNumberOrNull(hhea?.descender);
  let hheaLineGap = finiteNumberOrNull(hhea?.lineGap);
  return useTypoMetrics === true && typoAscender != null && typoDescender != null && typoLineGap != null
    ? {
        unitsPerEm,
        ascender: typoAscender,
        descender: typoDescender,
        lineGap: typoLineGap,
        source: "os2-typo",
        typoAscender,
        typoDescender,
        typoLineGap,
        hheaAscender: hheaAscender ?? void 0,
        hheaDescender: hheaDescender ?? void 0,
        hheaLineGap: hheaLineGap ?? void 0,
        useTypoMetrics,
      }
    : hheaAscender != null && hheaDescender != null && hheaLineGap != null
      ? {
          unitsPerEm,
          ascender: hheaAscender,
          descender: hheaDescender,
          lineGap: 0,
          source: "hhea",
          typoAscender: typoAscender ?? void 0,
          typoDescender: typoDescender ?? void 0,
          typoLineGap: typoLineGap ?? void 0,
          hheaAscender,
          hheaDescender,
          hheaLineGap,
          useTypoMetrics,
        }
      : {
          unitsPerEm,
          ascender: finiteNumberOrNull(font.ascender) ?? unitsPerEm,
          descender: finiteNumberOrNull(font.descender) ?? 0,
          lineGap: 0,
          source: "opentype-default",
          typoAscender: typoAscender ?? void 0,
          typoDescender: typoDescender ?? void 0,
          typoLineGap: typoLineGap ?? void 0,
          hheaAscender: hheaAscender ?? void 0,
          hheaDescender: hheaDescender ?? void 0,
          hheaLineGap: hheaLineGap ?? void 0,
          useTypoMetrics,
        };
}
__name(readFontVerticalMetrics, "readFontVerticalMetrics");
