var ClubGiftSelectedParser = class {
  static {
    __name(this, "ClubGiftSelectedParser");
  }
  productCode = "";
  products = [];
  flush() {
    this.products = [];
    return true;
  }
  parse(wrapper) {
    this.products = [];
    this.productCode = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.products.push(new CatalogPageMessageProductData(wrapper));
    return true;
  }
};
