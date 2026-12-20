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
    getChildByName(label, deep = false) {
      return this.getChildByLabel(label, deep);
    },
    getChildByLabel(label, deep = false) {
      let children = this.children;
      for (let i = 0; i < children.length; i++) {
        let child = children[i];
        if (child.label === label || (label instanceof RegExp && label.test(child.label))) return child;
      }
      if (deep)
        for (let i = 0; i < children.length; i++) {
          let childByLabel = children[i].getChildByLabel(label, true);
          if (childByLabel) return childByLabel;
        }
      return null;
    },
    getChildrenByLabel(label, deep = false, results = []) {
      let children = this.children;
      for (let i = 0; i < children.length; i++) {
        let child = children[i];
        if (child.label === label || (label instanceof RegExp && label.test(child.label))) {
          results.push(child);
        }
      }
      if (deep) for (let i = 0; i < children.length; i++) children[i].getChildrenByLabel(label, true, results);
      return results;
    },
  };
});
