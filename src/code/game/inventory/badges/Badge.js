var Badge = class Badge {
  constructor(model, badgeId, name, desc, isUnseen, ownerCount, badgeRarityId) {
    this._model = model;
    this._badgeId = badgeId;
    this._name = name;
    this._desc = desc;
    this._isUnseen = isUnseen;
    this._ownerCount = ownerCount;
    this._badgeRarityId = badgeRarityId;
    this.isSelected = false;
  }
  static {
    __name(this, "Badge");
  }
  static _badgeItemTemplate = null;
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  _isInitialized = false;
  _isInUse = false;
  _isSelected = false;
  _window = null;
  _bGCOLOR = null;
  _ownerCount;
  _badgeRarityId;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._bGCOLOR = null;
  }
  get badgeId() {
    return this._badgeId;
  }
  get badgeName() {
    return this._name;
  }
  get badgeDescription() {
    return this._desc;
  }
  get ownerCount() {
    return this._ownerCount;
  }
  get badgeRarityId() {
    return this._badgeRarityId;
  }
  get isInUse() {
    return this._isInUse;
  }
  set isInUse(isInUse) {
    this._isInUse = isInUse;
  }
  get isSelected() {
    return this._isSelected;
  }
  set isSelected(isSelected) {
    this._isSelected = isSelected;
    if (this._bGCOLOR == null || this._window == null) return;
    this._bGCOLOR.color = this._isUnseen ? Badge.THUMB_COLOR_UNSEEN : Badge.THUMB_COLOR_NORMAL;
    let childByName = this._window.findChildByName("outline");
    if (childByName != null) {
      childByName.visible = isSelected;
    }
  }
  get isUnseen() {
    return this._isUnseen;
  }
  set isUnseen(isUnseen) {
    if (this._isUnseen !== isUnseen) {
      this._isUnseen = isUnseen;
      this.isSelected = this._isSelected;
    }
  }
  updateMetadata(ownerCount, badgeRarityId) {
    this._ownerCount = ownerCount;
    this._badgeRarityId = badgeRarityId;
  }
  get window() {
    if (!this._isInitialized) {
      this.initWindow();
    }
    return this._window;
  }
  initWindow() {
    this._window = Badge._badgeItemTemplate?.clone();
    if (this._window == null) return;
    let childByName = this._window.findChildByName("badge");
    let widget = childByName?.widget;
    if (widget != null) {
      widget.badgeId = this.badgeId;
    }
    if (childByName != null) {
      childByName.visible = true;
    }
    this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
    this._window.procedure = (windowEvent, windowModel) => this.itemEventProc(windowEvent, windowModel);
    this._isInitialized = true;
  }
  itemEventProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._model.setBadgeSelected(this.badgeId);
    }
  }
};
