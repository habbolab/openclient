var HierarchicalDropdownOption = class {
  constructor(e, t = null, r = null) {
    this.label = e;
    this.value = t;
    this.children = r ?? [];
  }
  static {
    __name(this, "HierarchicalDropdownOption");
  }
  children;
  get isBranch() {
    return this.children.length > 0;
  }
};
