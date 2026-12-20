var MessengerHabbiconPickerEntry = class {
  constructor(habbiconId, name, favorite) {
    this.habbiconId = habbiconId;
    this.name = name;
    this.favorite = favorite;
    this.searchName = name != null ? name.toLowerCase() : "";
  }
  static {
    __name(this, "MessengerHabbiconPickerEntry");
  }
  searchName;
};
