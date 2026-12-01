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
  parse(e) {
    this.root = new NodeData(e);
    this.newAdditionsAvailable = e.readBoolean();
    this.catalogType = e.readString();
    return true;
  }
};
