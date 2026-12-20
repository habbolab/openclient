var PurseUpdateEvent = class extends FlashEvent {
  static {
    __name(this, "PurseUpdateEvent");
  }
  static CATALOG_PURSE_UPDATE = "catalog_purse_update";
  constructor(...args) {
    super(...args);
  }
};
