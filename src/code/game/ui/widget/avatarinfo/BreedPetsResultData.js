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
  populate(resultInfo) {
    this.stuffId = resultInfo.stuffId;
    this.classId = resultInfo.classId;
    this.productCode = resultInfo.productCode;
    this.userId = resultInfo.userId;
    this.userName = resultInfo.userName;
    this.rarityLevel = resultInfo.rarityLevel;
    this.hasMutation = resultInfo.hasMutation;
  }
};
