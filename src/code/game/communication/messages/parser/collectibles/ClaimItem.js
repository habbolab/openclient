var ClaimItem = class extends CollectibleBaseItem {
  static {
    __name(this, "ClaimItem");
  }
  setId;
  defaultCollectionName;
  constructor(e) {
    super(e);
    this.setId = e.readString();
    this.defaultCollectionName = e.readString();
  }
};
