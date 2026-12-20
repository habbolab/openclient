var RoomWidgetUseProductMessage = class extends RoomWidgetMessage {
  constructor(type, roomObjectId, petId = -1) {
    super(type);
    this.roomObjectId = roomObjectId;
    this.petId = petId;
  }
  static {
    __name(this, "RoomWidgetUseProductMessage");
  }
  static MONSTERPLANT_SEED = "RWUPM_MONSTERPLANT_SEED";
  static PET_PRODUCT = "RWUPM_PET_PRODUCT";
};
