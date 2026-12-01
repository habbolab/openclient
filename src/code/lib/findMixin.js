var findMixin;
var initFindMixin = __esm(() => {
  "use strict";

  initDeprecation();
  findMixin = {
    label: null,
    get name() {
      deprecation(v8_0_0, "Container.name property has been removed, use Container.label instead");
      return this.label;
    },
    set name(i) {
      deprecation(v8_0_0, "Container.name property has been removed, use Container.label instead");
      this.label = i;
    },
    getChildByName(i, e = false) {
      return this.getChildByLabel(i, e);
    },
    getChildByLabel(i, e = false) {
      let t = this.children;
      for (let r = 0; r < t.length; r++) {
        let a = t[r];
        if (a.label === i || (i instanceof RegExp && i.test(a.label))) return a;
      }
      if (e)
        for (let r = 0; r < t.length; r++) {
          let s = t[r].getChildByLabel(i, true);
          if (s) return s;
        }
      return null;
    },
    getChildrenByLabel(i, e = false, t = []) {
      let r = this.children;
      for (let a = 0; a < r.length; a++) {
        let s = r[a];
        if (s.label === i || (i instanceof RegExp && i.test(s.label))) {
          t.push(s);
        }
      }
      if (e) for (let a = 0; a < r.length; a++) r[a].getChildrenByLabel(i, true, t);
      return t;
    },
  };
});
