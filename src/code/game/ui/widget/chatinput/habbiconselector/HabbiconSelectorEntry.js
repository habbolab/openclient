var HabbiconSelectorEntry = class {
  constructor(e, t, r, a) {
    this.habbiconId = e;
    this.name = t;
    this.color = r;
    this.favorite = a;
    this.searchName = t != null ? t.toLowerCase() : "";
  }
  static {
    __name(this, "HabbiconSelectorEntry");
  }
  searchName;
};
