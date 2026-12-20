var CatalogLocalizationData = class {
  static {
    __name(this, "CatalogLocalizationData");
  }
  images;
  texts;
  constructor(wrapper) {
    this.images = [];
    this.texts = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.images.push(wrapper.readString());
    let textCount = wrapper.readInteger();
    for (let i = 0; i < textCount; i++) this.texts.push(wrapper.readString());
  }
};
