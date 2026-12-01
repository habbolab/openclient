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
  constructor(e) {
    this.typeId = e.readInteger();
    this.paletteId = e.readInteger();
    this.color = e.readString();
    this.breedId = e.readInteger();
    this.customPartCount = e.readInteger();
    for (let t = 0; t < this.customPartCount; t++) {
      this.customParts.push(e.readInteger());
      this.customParts.push(e.readInteger());
      this.customParts.push(e.readInteger());
    }
  }
  get figureString() {
    let e = `${this.typeId} ${this.paletteId} ${this.color}`;
    e += ` ${this.customPartCount}`;
    for (let t of this.customParts) e += ` ${t}`;
    return e;
  }
};
