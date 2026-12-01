var PetData = class {
  static {
    __name(this, "PetData");
  }
  id;
  name;
  figureData;
  level;
  rarityLevel;
  room = null;
  constructor(e, { includesRoom: t = true } = {}) {
    this.id = e.readInteger();
    this.name = e.readString();
    this.figureData = new InventoryPetFigureData(e);
    this.level = e.readInteger();
    this.rarityLevel = e.readInteger();
    if (!t) return;
    let r = e.readInteger();
    if (r !== -1) {
      this.room = { id: r, name: e.readString(), description: e.readString() };
    }
  }
  get typeId() {
    return this.figureData.typeId;
  }
  get paletteId() {
    return this.figureData.paletteId;
  }
  get color() {
    return this.figureData.color;
  }
  get breedId() {
    return this.figureData.breedId;
  }
  get customPartCount() {
    return this.figureData.customPartCount;
  }
  get figureString() {
    return this.figureData.figureString;
  }
};
