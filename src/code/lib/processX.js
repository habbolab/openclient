function processX(template, variationLists, depth, placeholders, results) {
  let options = variationLists[depth];
  for (let i = 0; i < options.length; i++) {
    let option = options[i];
    if (depth < variationLists.length - 1) {
      processX(template.replace(placeholders[depth], option), variationLists, depth + 1, placeholders, results);
    } else {
      results.push(template.replace(placeholders[depth], option));
    }
  }
}
function createStringVariations(template) {
  let placeholderPattern = /\{(.*?)\}/g;
  let placeholders = template.match(placeholderPattern);
  let results = [];
  if (placeholders) {
    let optionLists = [];
    placeholders.forEach((placeholder) => {
      let options = placeholder.substring(1, placeholder.length - 1).split(",");
      optionLists.push(options);
    });
    processX(template, optionLists, 0, placeholders, results);
  } else results.push(template);
  return results;
}
var initProcessX = __esm(() => {
  "use strict";

  __name(processX, "processX");
  __name(createStringVariations, "createStringVariations");
});
