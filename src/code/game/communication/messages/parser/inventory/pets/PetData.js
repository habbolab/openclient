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
  constructor(wrapper, { includesRoom: t = true } = {}) {
    this.id = wrapper.readInteger();
    this.name = wrapper.readString();
    this.figureData = new InventoryPetFigureData(wrapper);
    this.level = wrapper.readInteger();
    this.rarityLevel = wrapper.readInteger();
    if (!t) return;
    let r = wrapper.readInteger();
    if (r !== -1) {
      this.room = { id: r, name: wrapper.readString(), description: wrapper.readString() };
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
