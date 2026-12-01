var PerksUpdatedEvent = class PerksUpdatedEvent extends FlashEvent {
  static {
    __name(this, "PerksUpdatedEvent");
  }
  static PERKS_UPDATED = "PUE_perks_updated";
  constructor() {
    super(PerksUpdatedEvent.PERKS_UPDATED);
  }
};
