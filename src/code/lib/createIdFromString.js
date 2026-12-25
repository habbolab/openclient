function createIdFromString(key, group) {
  let id = idHash[key];
  if (id === void 0) {
    if (idCounterByGroup[group] === void 0) {
      idCounterByGroup[group] = 1;
    }
    idHash[key] = id = idCounterByGroup[group]++;
  }
  return id;
}
var idCounterByGroup;
var idHash;
var initCreateIdFromString = __esm(() => {
  "use strict";

  idCounterByGroup = Object.create(null);
  idHash = Object.create(null);
  __name(createIdFromString, "createIdFromString");
});
