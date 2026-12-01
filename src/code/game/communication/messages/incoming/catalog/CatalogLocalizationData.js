var CatalogLocalizationData = class {
  static {
    __name(this, "CatalogLocalizationData");
  }
  images;
  texts;
  constructor(e) {
    this.images = [];
    this.texts = [];
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this.images.push(e.readString());
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this.texts.push(e.readString());
  }
};
