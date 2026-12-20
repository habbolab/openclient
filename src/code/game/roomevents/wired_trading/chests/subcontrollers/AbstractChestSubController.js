var AbstractChestSubController = class {
  static {
    __name(this, "AbstractChestSubController");
  }
  _disposed = false;
  _parentController;
  _messageEvents;
  constructor(parentController) {
    this._parentController = parentController;
    this._messageEvents = [];
  }
  get parentController() {
    return this._parentController;
  }
  get roomEvents() {
    return this._parentController.roomEvents;
  }
  localize(key) {
    return this.localization.getLocalization(key, key);
  }
  get localization() {
    return this._parentController.localization;
  }
  addMessageEvent(messageEvent) {
    this._messageEvents.push(messageEvent);
    this._parentController.addMessageEvent(messageEvent);
  }
  removeMessageEvents() {
    for (let messageEvent of this._messageEvents) {
      this._parentController.removeMessageEvent(messageEvent);
      messageEvent.dispose();
    }
    this._messageEvents = null;
  }
  get canEdit() {
    return this.wrapperView.canEdit;
  }
  get canRead() {
    return this.wrapperView.canRead;
  }
  get canWithdraw() {
    return this.wrapperView.canWithdraw;
  }
  get wrapperView() {
    return this._parentController.chestWrapperView;
  }
  get viewingChestId() {
    return this.parentController.chestWrapperView.viewingChestId;
  }
  get type() {
    return -1;
  }
  get view() {
    return null;
  }
  get title() {
    return "";
  }
  get isEmpty() {
    return true;
  }
  clear() {}
  get itemCount() {
    return 0;
  }
  updateUI() {}
  get allowResizing() {
    return true;
  }
  dispose() {
    if (!this._disposed) {
      this.removeMessageEvents();
      this._parentController = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
