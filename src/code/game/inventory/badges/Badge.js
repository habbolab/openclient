var Badge = class Badge {
  constructor(e, t, r, a, s, o, d) {
    this._model = e;
    this._badgeId = t;
    this._name = r;
    this._desc = a;
    this._isUnseen = s;
    this._ownerCount = o;
    this._badgeRarityId = d;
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
  set isInUse(e) {
    this._isInUse = e;
  }
  get isSelected() {
    return this._isSelected;
  }
  set isSelected(e) {
    this._isSelected = e;
    if (this._bGCOLOR == null || this._window == null) return;
    this._bGCOLOR.color = this._isUnseen ? Badge.THUMB_COLOR_UNSEEN : Badge.THUMB_COLOR_NORMAL;
    let t = this._window.findChildByName("outline");
    if (t != null) {
      t.visible = e;
    }
  }
  get isUnseen() {
    return this._isUnseen;
  }
  set isUnseen(e) {
    if (this._isUnseen !== e) {
      this._isUnseen = e;
      this.isSelected = this._isSelected;
    }
  }
  updateMetadata(e, t) {
    this._ownerCount = e;
    this._badgeRarityId = t;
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
    let e = this._window.findChildByName("badge");
    let t = e?.widget;
    if (t != null) {
      t.badgeId = this.badgeId;
    }
    if (e != null) {
      e.visible = true;
    }
    this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
    this._window.procedure = (r, a) => this.itemEventProc(r, a);
    this._isInitialized = true;
  }
  itemEventProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._model.setBadgeSelected(this.badgeId);
    }
  }
};
