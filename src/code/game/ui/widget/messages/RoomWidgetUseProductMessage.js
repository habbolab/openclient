var RoomWidgetUseProductMessage = class extends RoomWidgetMessage {
  constructor(t, r, a = -1) {
    super(t);
    this.roomObjectId = r;
    this.petId = a;
  }
  static {
    __name(this, "RoomWidgetUseProductMessage");
  }
  static MONSTERPLANT_SEED = "RWUPM_MONSTERPLANT_SEED";
  static PET_PRODUCT = "RWUPM_PET_PRODUCT";
};
