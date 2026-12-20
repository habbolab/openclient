var PetSupplementedNotificationParser = class {
  static {
    __name(this, "PetSupplementedNotificationParser");
  }
  petId = 0;
  userId = 0;
  supplementType = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.petId = wrapper.readInteger();
    this.userId = wrapper.readInteger();
    this.supplementType = wrapper.readInteger();
    return true;
  }
};
