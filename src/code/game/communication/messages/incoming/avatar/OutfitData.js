var OutfitData = class {
  static {
    __name(this, "OutfitData");
  }
  slotId;
  figureString;
  gender;
  constructor(e) {
    this.slotId = e.readInteger();
    this.figureString = e.readString();
    this.gender = e.readString();
  }
};
