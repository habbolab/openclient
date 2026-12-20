function buildCustomVarsXml(customVars) {
  let variableLines = (customVars?.variables ?? [])
    .filter((variableName) => variableName !== "")
    .map((variableName) => `      <variable name="${escapeXmlAttribute(variableName)}" />`);
  return variableLines.length === 0
    ? null
    : `   <customvars>
${variableLines.join(`
`)}
   </customvars>`;
}
__name(buildCustomVarsXml, "buildCustomVarsXml");
