function buildCustomVarsXml(i) {
  let e = (i?.variables ?? []).filter((t) => t !== "").map((t) => `      <variable name="${escapeXmlAttribute(t)}" />`);
  return e.length === 0
    ? null
    : `   <customvars>
${e.join(`
`)}
   </customvars>`;
}
__name(buildCustomVarsXml, "buildCustomVarsXml");
