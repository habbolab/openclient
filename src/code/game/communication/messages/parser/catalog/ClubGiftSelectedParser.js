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
  parse(e) {
    this.products = [];
    this.productCode = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.products.push(new CatalogPageMessageProductData(e));
    return true;
  }
};
