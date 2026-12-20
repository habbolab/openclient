function generateLayoutHash({ groups }) {
  let hash = [];
  for (let i = 0; i < groups.length; i++) {
    let entry = groups[i];
    if (!hash[entry.group]) {
      hash[entry.group] = {};
    }
    hash[entry.group][entry.name] = entry.binding;
  }
  return hash;
}
var initGenerateLayoutHash = __esm(() => {
  "use strict";

  __name(generateLayoutHash, "generateLayoutHash");
});
