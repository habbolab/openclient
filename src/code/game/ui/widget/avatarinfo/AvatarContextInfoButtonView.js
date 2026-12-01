var AvatarContextInfoButtonView = class extends ButtonMenuView {
  static {
    __name(this, "AvatarContextInfoButtonView");
  }
  _userId = 0;
  _userName = "";
  _userType = 0;
  _allowNameChange = false;
  _roomIndex = 0;
  _isBlocked = false;
  constructor(e) {
    super(e);
  }
  get userId() {
    return this._userId;
  }
  get userType() {
    return this._userType;
  }
  get roomIndex() {
    return this._roomIndex;
  }
  get userName() {
    return this._userName;
  }
  get allowNameChange() {
    return this._allowNameChange;
  }
  get isBlocked() {
    return this._isBlocked;
  }
  static setup(e, t, r, a, s, o = false, d = false, c = false) {
    e._userId = t;
    e._userName = r;
    e._userType = s;
    e._roomIndex = a;
    e._allowNameChange = o;
    e._fadeAfterDelay = d;
    e._isBlocked = c;
    this.setupContext(e);
  }
  updateWindow() {
    let e = this.widget;
    if (e?.assets == null || e.windowManager == null) return;
    if (this._window == null) {
      let r = e.assets.getAssetByName("avatar_info_widget")?.content ?? null;
      this._window = r != null ? e.windowManager.buildFromXML(r, 0) : null;
      if (this._window == null) return;
    }
    this._window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._window.findChildByName("border")?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    let t = this._window.findChildByName("name");
    if (t != null) {
      if (this._isBlocked) {
        t.italic = true;
        t.caption = "${infostand.blocked_user}";
      } else {
        t.italic = false;
        this._window.findChildByName("name").caption = this._userName;
      }
    }
    this.updateRelationshipStatus();
    if (!this._allowNameChange) {
      this._window.findChildByName("change_name_container").visible = false;
      this._window.height = 39;
    } else {
      let r = this._window.findChildByName("change_name_container");
      if (r != null) {
        r.visible = true;
        this._window.height = 39 + r.height;
        this.addMouseClickListener(r, this.clickHandler);
      }
    }
    this.activeView = this._window;
  }
  getOffset(e) {
    let t = -(this._activeView?.height ?? 0);
    if (
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_BOT ||
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
    ) {
      t -= 10;
    } else {
      t -= 4;
    }
    return t;
  }
  updateRelationshipStatus() {
    if (this.widget?.friendList != null && this._window != null) {
      let e = this._window.findChildByName("relationship_status");
      if (e != null) {
        e.assetUri = `relationship_status_${RelationshipStatusEnum.statusAsString(this.widget.friendList.getRelationshipStatus(this.userId))}`;
      }
    }
  }
  get widget() {
    return this._widget;
  }
};
