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
    set name(label) {
      deprecation(v8_0_0, "Container.name property has been removed, use Container.label instead");
      this.label = label;
    },
    getChildByName(i, e = false) {
      return this.getChildByLabel(i, e);
    },
    getChildByLabel(i, e = false) {
      let children = this.children;
      for (let r = 0; r < children.length; r++) {
        let a = children[r];
        if (a.label === i || (i instanceof RegExp && i.test(a.label))) return a;
      }
      if (e)
        for (let r = 0; r < children.length; r++) {
          let childByLabel = children[r].getChildByLabel(i, true);
          if (childByLabel) return childByLabel;
        }
      return null;
    },
    getChildrenByLabel(i, e = false, t = []) {
      let children = this.children;
      for (let a = 0; a < children.length; a++) {
        let s = children[a];
        if (s.label === i || (i instanceof RegExp && i.test(s.label))) {
          t.push(s);
        }
      }
      if (e) for (let a = 0; a < children.length; a++) children[a].getChildrenByLabel(i, true, t);
      return t;
    },
  };
});
