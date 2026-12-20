function clearList(list, startIndex) {
  if (!startIndex) {
    startIndex = 0;
  }
  for (let index = startIndex; index < list.length && list[index]; index++) list[index] = null;
}
var initClearList = __esm(() => {
  "use strict";

  __name(clearList, "clearList");
});
