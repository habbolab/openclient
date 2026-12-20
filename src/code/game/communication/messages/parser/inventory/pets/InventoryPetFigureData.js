var InventoryPetFigureData = class {
  static {
    __name(this, "PetFigureData");
  }
  typeId;
  paletteId;
  color;
  breedId;
  customPartCount;
  customParts = [];
  constructor(wrapper) {
    this.typeId = wrapper.readInteger();
    this.paletteId = wrapper.readInteger();
    this.color = wrapper.readString();
    this.breedId = wrapper.readInteger();
    this.customPartCount = wrapper.readInteger();
    for (let i = 0; i < this.customPartCount; i++) {
      this.customParts.push(wrapper.readInteger());
      this.customParts.push(wrapper.readInteger());
      this.customParts.push(wrapper.readInteger());
    }
  }
  get figureString() {
    let figureString = `${this.typeId} ${this.paletteId} ${this.color}`;
    figureString += ` ${this.customPartCount}`;
    for (let customPart of this.customParts) figureString += ` ${customPart}`;
    return figureString;
  }
};
