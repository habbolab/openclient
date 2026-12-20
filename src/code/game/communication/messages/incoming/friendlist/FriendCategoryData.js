var FriendCategoryData = class {
  static {
    __name(this, "FriendCategoryData");
  }
  id;
  name;
  constructor(wrapper) {
    this.id = wrapper.readInteger();
    this.name = wrapper.readString();
  }
};
