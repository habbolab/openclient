var SetChestNotificationPreferencesMessageComposer = class {
  static {
    __name(this, "SetChestNotificationPreferencesMessageComposer");
  }
  _data = [];
  constructor(
    chestId,
    notificationMode,
    notifyChestFull,
    notifyDonation,
    notifySomeoneWithdraws,
    notifyChestEmpty,
    notifyWiredTransaction,
  ) {
    this._data.push(chestId);
    this._data.push(notificationMode);
    this._data.push(notifyChestFull);
    this._data.push(notifyDonation);
    this._data.push(notifySomeoneWithdraws);
    this._data.push(notifyChestEmpty);
    this._data.push(notifyWiredTransaction);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
