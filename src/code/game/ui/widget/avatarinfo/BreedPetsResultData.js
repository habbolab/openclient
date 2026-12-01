var BreedPetsResultData = class {
  static {
    __name(this, "BreedPetsResultData");
  }
  stuffId = 0;
  classId = 0;
  productCode = "";
  userId = 0;
  userName = "";
  rarityLevel = 0;
  hasMutation = false;
  populate(e) {
    this.stuffId = e.stuffId;
    this.classId = e.classId;
    this.productCode = e.productCode;
    this.userId = e.userId;
    this.userName = e.userName;
    this.rarityLevel = e.rarityLevel;
    this.hasMutation = e.hasMutation;
  }
};
