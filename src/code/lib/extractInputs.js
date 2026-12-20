function extractInputs(source, inputs) {
  let match;
  let inputRegex = /@in\s+([^;]+);/g;
  for (; (match = inputRegex.exec(source)) !== null;) inputs.push(match[1]);
}
function compileInputs(fragments, template, sortInputs = false) {
  let inputs = [];
  extractInputs(template, inputs);
  fragments.forEach((fragment) => {
    if (fragment.header) {
      extractInputs(fragment.header, inputs);
    }
  });
  let sortedInputs = inputs;
  if (sortInputs) {
    sortedInputs.sort();
  }
  let inputDeclarations = sortedInputs.map((input, index) => `       @location(${index}) ${input},`).join(`
`);
  let result = template.replace(/@in\s+[^;]+;\s*/g, "");
  result = result.replace(
    "{{in}}",
    `
${inputDeclarations}
`,
  );
  return result;
}
var initExtractInputs = __esm(() => {
  "use strict";

  __name(extractInputs, "extractInputs");
  __name(compileInputs, "compileInputs");
});
