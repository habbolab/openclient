var FriendCategoryData = class {
  static {
    __name(this, "FriendCategoryData");
  }
  id;
  name;
  constructor(e) {
    this.id = e.readInteger();
    this.name = e.readString();
  }
};
