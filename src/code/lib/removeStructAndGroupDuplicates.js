function removeStructAndGroupDuplicates(i, e) {
  let t = new Set();
  let r = new Set();
  let a = [...i.structs, ...e.structs].filter((o) => (t.has(o.name) ? false : (t.add(o.name), true)));
  let s = [...i.groups, ...e.groups].filter((o) => {
    let d = `${o.name}-${o.binding}`;
    return r.has(d) ? false : (r.add(d), true);
  });
  return { structs: a, groups: s };
}
var initRemoveStructAndGroupDuplicates = __esm(() => {
  "use strict";

  __name(removeStructAndGroupDuplicates, "removeStructAndGroupDuplicates");
});
