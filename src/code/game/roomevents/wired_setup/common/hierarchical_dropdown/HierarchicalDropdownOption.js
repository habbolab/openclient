var HierarchicalDropdownOption = class {
  constructor(label, value = null, r = null) {
    this.label = label;
    this.value = value;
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
