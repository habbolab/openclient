function createIdFromString(key, group) {
  let id = idHash[key];
  if (id === void 0) {
    if (___Fe[group] === void 0) {
      ___Fe[group] = 1;
    }
    idHash[key] = id = ___Fe[group]++;
  }
  return id;
}
var ___Fe;
var idHash;
var initCreateIdFromString = __esm(() => {
  "use strict";

  ___Fe = Object.create(null);
  idHash = Object.create(null);
  __name(createIdFromString, "createIdFromString");
});
