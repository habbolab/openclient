var PerkManager = class {
  constructor(sessionDataManager) {
    this._sessionDataManager = sessionDataManager;
    if (this._sessionDataManager?.communication != null) {
      this._perkAllowancesMessageEvent = this._sessionDataManager.communication.addHabboConnectionMessageEvent(
        new PerkAllowancesMessageEvent(this.onPerkAllowances),
      );
    }
  }
  static {
    __name(this, "PerkManager");
  }
  _ready = false;
  _perkAllowancesMessageEvent = null;
  _perks = new Map();
  get disposed() {
    return this._sessionDataManager == null;
  }
  get isReady() {
    return this._ready;
  }
  dispose() {
    if (!this.disposed) {
      this._perks.clear();
      this._sessionDataManager?.communication?.removeHabboConnectionMessageEvent(this._perkAllowancesMessageEvent);
      this._perkAllowancesMessageEvent = null;
      this._sessionDataManager = null;
    }
  }
  isPerkAllowed(perkCode) {
    return this._perks.get(perkCode)?.isAllowed ?? false;
  }
  getPerkErrorMessage(perkCode) {
    return this._perks.get(perkCode)?.errorMessage ?? "";
  }
  onPerkAllowances = __name((event) => {
    for (let perk of event.getParser().getPerks()) this._perks.set(perk.code, perk);
    this._ready = true;
    this._sessionDataManager?.events.dispatchEvent?.(new PerksUpdatedEvent());
  }, "onPerkAllowances");
};
