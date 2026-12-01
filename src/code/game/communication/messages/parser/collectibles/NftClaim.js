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
  constructor(e) {
    this.claimId = e.readString();
    this.status = e.readInteger();
    this.claimedAmount = e.readInteger();
    this.claimLimit = e.readInteger();
    this.validFrom = e.readLong();
    this.validTo = e.readLong();
    this.createdAt = e.readLong();
    this.updatedAt = e.readLong();
    this.collection = e.readString();
    this.productCode = e.readString();
    this.wallet = e.readString();
    this.claimItem = new ClaimItem(e);
  }
};
