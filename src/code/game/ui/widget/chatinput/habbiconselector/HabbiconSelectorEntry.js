var HabbiconSelectorEntry = class {
  constructor(habbiconId, name, color, favorite) {
    this.habbiconId = habbiconId;
    this.name = name;
    this.color = color;
    this.favorite = favorite;
    this.searchName = name != null ? name.toLowerCase() : "";
  }
  static {
    __name(this, "HabbiconSelectorEntry");
  }
  searchName;
};
