function sortChildren(i, e) {
  return i._zIndex - e._zIndex;
}
var sortMixin;
var initSortMixin = __esm(() => {
  "use strict";

  sortMixin = {
    _zIndex: 0,
    sortDirty: false,
    sortableChildren: false,
    get zIndex() {
      return this._zIndex;
    },
    set zIndex(i) {
      if (this._zIndex !== i) {
        this._zIndex = i;
        this.depthOfChildModified();
      }
    },
    depthOfChildModified() {
      if (this.parent) {
        this.parent.sortableChildren = true;
        this.parent.sortDirty = true;
      }
      if (this.parentRenderGroup) {
        this.parentRenderGroup.structureDidChange = true;
      }
    },
    sortChildren() {
      if (this.sortDirty) {
        this.sortDirty = false;
        this.children.sort(sortChildren);
      }
    },
  };
  __name(sortChildren, "sortChildren");
});
