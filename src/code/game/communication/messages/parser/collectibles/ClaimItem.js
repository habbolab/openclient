var ClaimItem = class extends CollectibleBaseItem {
  static {
    __name(this, "ClaimItem");
  }
  setId;
  defaultCollectionName;
  constructor(wrapper) {
    super(wrapper);
    this.setId = wrapper.readString();
    this.defaultCollectionName = wrapper.readString();
  }
};
