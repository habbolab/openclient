function extractOutputs(source, outputs) {
  let match;
  let outputRegex = /@out\s+([^;]+);/g;
  for (; (match = outputRegex.exec(source)) !== null;) outputs.push(match[1]);
}
function extractVariableName(declaration) {
  let match = /\b(\w+)\s*:/g.exec(declaration);
  return match ? match[1] : "";
}
function stripVariable(declaration) {
  let attributeRegex = /@.*?\s+/g;
  return declaration.replace(attributeRegex, "");
}
function compileOutputs(fragments, template) {
  let outputs = [];
  extractOutputs(template, outputs);
  fragments.forEach((fragment) => {
    if (fragment.header) {
      extractOutputs(fragment.header, outputs);
    }
  });
  let locationIndex = 0;
  let structMembers = outputs
    .sort()
    .map((output) => (output.indexOf("builtin") > -1 ? output : `@location(${locationIndex++}) ${output}`)).join(`,
`);
  let variableDeclarations = outputs.sort().map((output) => `       var ${stripVariable(output)};`).join(`
`);
  let returnStatement = `return VSOutput(
            ${outputs.sort().map((output) => ` ${extractVariableName(output)}`).join(`,
`)});`;
  let result = template.replace(/@out\s+[^;]+;\s*/g, "");
  result = result.replace(
    "{{struct}}",
    `
${structMembers}
`,
  );
  result = result.replace(
    "{{start}}",
    `
${variableDeclarations}
`,
  );
  result = result.replace(
    "{{return}}",
    `
${returnStatement}
`,
  );
  return result;
}
var initExtractOutputs = __esm(() => {
  "use strict";

  __name(extractOutputs, "extractOutputs");
  __name(extractVariableName, "extractVariableName");
  __name(stripVariable, "stripVariable");
  __name(compileOutputs, "compileOutputs");
});
