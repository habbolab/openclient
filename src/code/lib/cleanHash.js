function cleanHash(i) {
  let e = false;
  for (let r in i)
    if (i[r] == null) {
      e = true;
      break;
    }
  if (!e) return i;
  let t = Object.create(null);
  for (let r in i) {
    let a = i[r];
    if (a) {
      t[r] = a;
    }
  }
  return t;
}
function cleanArray(i) {
  let e = 0;
  for (let t = 0; t < i.length; t++)
    if (i[t] == null) {
      e++;
    } else {
      i[t - e] = i[t];
    }
  i.length -= e;
  return i;
}
var initCleanHash = __esm(() => {
  "use strict";

  __name(cleanHash, "cleanHash");
  __name(cleanArray, "cleanArray");
});
