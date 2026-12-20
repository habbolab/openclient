var PetRespectNotificationParser = class PetRespectNotificationParser {
  static {
    __name(this, "PetRespectNotificationParser");
  }
  static PET_TYPE_MONSTERPLANT = 16;
  respect = 0;
  petOwnerId = 0;
  petData = null;
  flush() {
    this.petData = null;
    return true;
  }
  parse(wrapper) {
    this.respect = wrapper.readInteger();
    this.petOwnerId = wrapper.readInteger();
    this.petData = new PetData(wrapper, { includesRoom: false });
    return true;
  }
  isTreat() {
    return this.petData?.typeId === PetRespectNotificationParser.PET_TYPE_MONSTERPLANT;
  }
};
