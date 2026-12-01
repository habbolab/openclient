var MessengerHabbiconPickerEntry = class {
  constructor(e, t, r) {
    this.habbiconId = e;
    this.name = t;
    this.favorite = r;
    this.searchName = t != null ? t.toLowerCase() : "";
  }
  static {
    __name(this, "MessengerHabbiconPickerEntry");
  }
  searchName;
};
