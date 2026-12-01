var convertToList;
var initConvertToList = __esm(() => {
  "use strict";

  convertToList = __name((i, e, t = false) => {
    if (!Array.isArray(i)) {
      i = [i];
    }
    return e ? i.map((r) => (typeof r == "string" || t ? e(r) : r)) : i;
  }, "convertToList");
});
