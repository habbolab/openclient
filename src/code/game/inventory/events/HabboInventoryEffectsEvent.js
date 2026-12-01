var HabboInventoryEffectsEvent = class extends FlashEvent {
  static {
    __name(this, "HabboInventoryEffectsEvent");
  }
  static EFFECTS_CHANGED = "HIEE_EFFECTS_CHANGED";
  constructor(...e) {
    super(...e);
  }
};
