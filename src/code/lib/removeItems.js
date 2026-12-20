function removeItems(array, start, count) {
  let length = array.length;
  let index;
  if (start >= length || count === 0) return;
  count = start + count > length ? length - start : count;
  let newLength = length - count;
  for (index = start; index < newLength; ++index) array[index] = array[index + count];
  array.length = newLength;
}
var initRemoveItems = __esm(() => {
  "use strict";

  __name(removeItems, "removeItems");
});
