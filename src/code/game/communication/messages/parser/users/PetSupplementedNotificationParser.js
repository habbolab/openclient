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
  parse(e) {
    this.petId = e.readInteger();
    this.userId = e.readInteger();
    this.supplementType = e.readInteger();
    return true;
  }
};
