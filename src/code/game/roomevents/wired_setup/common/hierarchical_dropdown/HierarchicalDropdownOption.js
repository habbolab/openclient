var HierarchicalDropdownOption = class {
  constructor(label, value = null, children = null) {
    this.label = label;
    this.value = value;
    this.children = children ?? [];
  }
  static {
    __name(this, "HierarchicalDropdownOption");
  }
  children;
  get isBranch() {
    return this.children.length > 0;
  }
};
