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
  static setup(
    avatarContextInfoButtonView,
    userId,
    userName,
    roomIndex,
    userType,
    allowNameChange = false,
    fadeAfterDelay = false,
    isBlocked = false,
  ) {
    avatarContextInfoButtonView._userId = userId;
    avatarContextInfoButtonView._userName = userName;
    avatarContextInfoButtonView._userType = userType;
    avatarContextInfoButtonView._roomIndex = roomIndex;
    avatarContextInfoButtonView._allowNameChange = allowNameChange;
    avatarContextInfoButtonView._fadeAfterDelay = fadeAfterDelay;
    avatarContextInfoButtonView._isBlocked = isBlocked;
    this.setupContext(avatarContextInfoButtonView);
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
    let name = this._window.findChildByName("name");
    if (name != null) {
      if (this._isBlocked) {
        name.italic = true;
        name.caption = "${infostand.blocked_user}";
      } else {
        name.italic = false;
        this._window.findChildByName("name").caption = this._userName;
      }
    }
    this.updateRelationshipStatus();
    if (!this._allowNameChange) {
      this._window.findChildByName("change_name_container").visible = false;
      this._window.height = 39;
    } else {
      let changeNameContainer = this._window.findChildByName("change_name_container");
      if (changeNameContainer != null) {
        changeNameContainer.visible = true;
        this._window.height = 39 + changeNameContainer.height;
        this.addMouseClickListener(changeNameContainer, this.clickHandler);
      }
    }
    this.activeView = this._window;
  }
  getOffset(targetRectangle) {
    let offset = -(this._activeView?.height ?? 0);
    if (
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_BOT ||
      this._userType === RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
    ) {
      offset -= 10;
    } else {
      offset -= 4;
    }
    return offset;
  }
  updateRelationshipStatus() {
    if (this.widget?.friendList != null && this._window != null) {
      let relationshipStatus = this._window.findChildByName("relationship_status");
      if (relationshipStatus != null) {
        relationshipStatus.assetUri = `relationship_status_${RelationshipStatusEnum.statusAsString(this.widget.friendList.getRelationshipStatus(this.userId))}`;
      }
    }
  }
  get widget() {
    return this._widget;
  }
};
