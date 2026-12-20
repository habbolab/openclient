var CatalogIndexMessageParser = class {
  static {
    __name(this, "CatalogIndexMessageParser");
  }
  root = null;
  newAdditionsAvailable = false;
  catalogType = "";
  flush() {
    this.root = null;
    return true;
  }
  parse(wrapper) {
    this.root = new NodeData(wrapper);
    this.newAdditionsAvailable = wrapper.readBoolean();
    this.catalogType = wrapper.readString();
    return true;
  }
};
