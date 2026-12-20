function buildCustomVarsXml(customVars) {
  let variableLines = (customVars?.variables ?? [])
    .filter((variableName) => variableName !== "")
    .map((t) => `      <variable name="${escapeXmlAttribute(t)}" />`);
  return variableLines.length === 0
    ? null
    : `   <customvars>
${variableLines.join(`
`)}
   </customvars>`;
}
__name(buildCustomVarsXml, "buildCustomVarsXml");
