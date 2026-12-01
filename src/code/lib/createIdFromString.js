function createIdFromString(i, e) {
  let t = idHash[i];
  if (t === void 0) {
    if (___Fe[e] === void 0) {
      ___Fe[e] = 1;
    }
    idHash[i] = t = ___Fe[e]++;
  }
  return t;
}
var ___Fe;
var idHash;
var initCreateIdFromString = __esm(() => {
  "use strict";

  ___Fe = Object.create(null);
  idHash = Object.create(null);
  __name(createIdFromString, "createIdFromString");
});
