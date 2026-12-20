function definedProps(source) {
  let result = {};
  for (let key in source)
    if (source[key] !== void 0) {
      result[key] = source[key];
    }
  return result;
}
var initDefinedProps = __esm(() => {
  "use strict";

  __name(definedProps, "definedProps");
});
