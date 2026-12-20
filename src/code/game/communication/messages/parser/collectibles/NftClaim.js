var NftClaim = class {
  static {
    __name(this, "NftClaim");
  }
  claimId;
  status;
  claimedAmount;
  claimLimit;
  validFrom;
  validTo;
  createdAt;
  updatedAt;
  collection;
  productCode;
  wallet;
  claimItem;
  constructor(wrapper) {
    this.claimId = wrapper.readString();
    this.status = wrapper.readInteger();
    this.claimedAmount = wrapper.readInteger();
    this.claimLimit = wrapper.readInteger();
    this.validFrom = wrapper.readLong();
    this.validTo = wrapper.readLong();
    this.createdAt = wrapper.readLong();
    this.updatedAt = wrapper.readLong();
    this.collection = wrapper.readString();
    this.productCode = wrapper.readString();
    this.wallet = wrapper.readString();
    this.claimItem = new ClaimItem(wrapper);
  }
};
