function cleanHash(hash) {
  let hasNull = false;
  for (let key in hash)
    if (hash[key] == null) {
      hasNull = true;
      break;
    }
  if (!hasNull) return hash;
  let result = Object.create(null);
  for (let key in hash) {
    let value = hash[key];
    if (value) {
      result[key] = value;
    }
  }
  return result;
}
function cleanArray(array) {
  let removedCount = 0;
  for (let index = 0; index < array.length; index++)
    if (array[index] == null) {
      removedCount++;
    } else {
      array[index - removedCount] = array[index];
    }
  array.length -= removedCount;
  return array;
}
var initCleanHash = __esm(() => {
  "use strict";

  __name(cleanHash, "cleanHash");
  __name(cleanArray, "cleanArray");
});
