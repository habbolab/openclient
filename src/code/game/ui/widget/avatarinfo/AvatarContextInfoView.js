var AvatarContextInfoView = class extends ContextInfoView {
  static {
    __name(this, "AvatarContextInfoView");
  }
  _userId = 0;
  _userName = "";
  _userType = 0;
  _allowNameChange = false;
  _roomIndex = 0;
  _isBlocked = false;
  constructor(unknownIHabboUiWidgetContextmenu1) {
    super(unknownIHabboUiWidgetContextmenu1);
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
  static setup(avatarContextInfoView, t, r, a, s, o = false, d = false) {
    avatarContextInfoView._userId = t;
    avatarContextInfoView._userName = r;
    avatarContextInfoView._userType = s;
    avatarContextInfoView._roomIndex = a;
    avatarContextInfoView._allowNameChange = o;
    avatarContextInfoView._isBlocked = d;
    this.setupContext(avatarContextInfoView);
  }
  updateWindow() {
    let widget = this.widget;
    if (widget?.assets == null || widget.windowManager == null) return;
    if (this._window == null) {
      let content = widget.assets.getAssetByName("avatar_info_widget")?.content ?? null;
      this._window = content != null ? widget.windowManager.buildFromXML(content, 0) : null;
      if (this._window == null) return;
    }
    this._window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._window.findChildByName("border")?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    let childByName = this._window.findChildByName("name");
    if (childByName != null) {
      if (this._isBlocked) {
        childByName.italic = true;
        childByName.caption = "${infostand.blocked_user}";
      } else {
        childByName.italic = false;
        childByName.caption = this._userName;
      }
      childByName.caption = this._userName;
    }
    this.updateRelationshipStatus();
    this._window.findChildByName("change_name_container").visible = false;
    this._window.height = 39;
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
      let childByName = this._window.findChildByName("relationship_status");
      if (childByName != null) {
        childByName.assetUri = `relationship_status_${RelationshipStatusEnum.statusAsString(this.widget.friendList.getRelationshipStatus(this.userId))}`;
      }
    }
  }
  get widget() {
    return this._widget;
  }
};
