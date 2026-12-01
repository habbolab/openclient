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
  parse(e) {
    this.respect = e.readInteger();
    this.petOwnerId = e.readInteger();
    this.petData = new PetData(e, { includesRoom: false });
    return true;
  }
  isTreat() {
    return this.petData?.typeId === PetRespectNotificationParser.PET_TYPE_MONSTERPLANT;
  }
};
