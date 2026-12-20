var convertToList;
var initConvertToList = __esm(() => {
  "use strict";

  convertToList = __name((items, convert, convertAll = false) => {
    if (!Array.isArray(items)) {
      items = [items];
    }
    return convert ? items.map((item) => (typeof item == "string" || convertAll ? convert(item) : item)) : items;
  }, "convertToList");
});
