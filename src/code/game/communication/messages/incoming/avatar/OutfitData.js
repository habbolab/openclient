var OutfitData = class {
  static {
    __name(this, "OutfitData");
  }
  slotId;
  figureString;
  gender;
  constructor(wrapper) {
    this.slotId = wrapper.readInteger();
    this.figureString = wrapper.readString();
    this.gender = wrapper.readString();
  }
};
