var AccountPreferencesParser = class {
  static {
    __name(this, "AccountPreferencesParser");
  }
  _rdc9f11e338ebd1 = -1;
  _r45bfdf35620222 = 0;
  get _r9d1c425126fae4() {
    return this._rdc9f11e338ebd1;
  }
  get keyboardLayout() {
    return this._r45bfdf35620222;
  }
  _traxVolume = 0;
  _furniVolume = 0;
  _uiVolume = 0;
  _freeFlowChatDisabled = false;
  _roomInvitesIgnored = false;
  _roomCameraFollowDisabled = false;
  _uiFlags = 0;
  _preferedChatStyle = 0;
  _wiredMenuButton = false;
  _wiredInspectButton = false;
  _playTestMode = false;
  _wiredWhisperDisabled = false;
  _showAllNotifications = "";
  _chatSizePreference = 0;
  _chatMode = RoomChatSettings.CHAT_MODE_FREE_FLOW;
  _chatBubbleWidth = RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
  _chatScrollSpeed = RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
  _onlineIndicatorPreference = 0;
  get traxVolume() {
    return this._traxVolume;
  }
  get furniVolume() {
    return this._furniVolume;
  }
  get uiVolume() {
    return this._uiVolume;
  }
  get freeFlowChatDisabled() {
    return this._freeFlowChatDisabled;
  }
  get roomInvitesIgnored() {
    return this._roomInvitesIgnored;
  }
  get roomCameraFollowDisabled() {
    return this._roomCameraFollowDisabled;
  }
  get uiFlags() {
    return this._uiFlags;
  }
  get preferedChatStyle() {
    return this._preferedChatStyle;
  }
  get wiredMenuButton() {
    return this._wiredMenuButton;
  }
  get wiredInspectButton() {
    return this._wiredInspectButton;
  }
  get playTestMode() {
    return this._playTestMode;
  }
  get wiredWhisperDisabled() {
    return this._wiredWhisperDisabled;
  }
  get _r1916d89907795e() {
    return this._showAllNotifications;
  }
  get wiredUiStyle() {
    return this._chatSizePreference;
  }
  get chatMode() {
    return this._chatMode;
  }
  get chatBubbleWidth() {
    return this._chatBubbleWidth;
  }
  get chatScrollSpeed() {
    return this._chatScrollSpeed;
  }
  get onlineIndicatorPreference() {
    return this._onlineIndicatorPreference;
  }
  flush() {
    this._freeFlowChatDisabled = false;
    this._roomCameraFollowDisabled = false;
    this._uiFlags = 0;
    this._preferedChatStyle = 0;
    this._wiredMenuButton = false;
    this._wiredInspectButton = false;
    this._playTestMode = false;
    this._wiredWhisperDisabled = false;
    this._showAllNotifications = "";
    this._chatSizePreference = 0;
    this._chatMode = RoomChatSettings.CHAT_MODE_FREE_FLOW;
    this._chatBubbleWidth = RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
    this._chatScrollSpeed = RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
    this._onlineIndicatorPreference = 0;
    this._r45bfdf35620222 = 0;
    return true;
  }
  parse(e) {
    this._uiVolume = e.readInteger();
    this._furniVolume = e.readInteger();
    this._traxVolume = e.readInteger();
    this._freeFlowChatDisabled = e.readBoolean();
    this._roomInvitesIgnored = e.readBoolean();
    this._roomCameraFollowDisabled = e.readBoolean();
    this._uiFlags = e.readInteger();
    this._preferedChatStyle = e.readInteger();
    this._wiredMenuButton = e.readBoolean();
    this._wiredInspectButton = e.readBoolean();
    this._playTestMode = e.readBoolean();
    e.readInteger();
    e.readBoolean();
    if (e.bytesAvailable > 0) {
      this._wiredWhisperDisabled = e.readBoolean();
    }
    if (e.bytesAvailable > 0) {
      this._showAllNotifications = e.readString();
    } else {
      this._showAllNotifications = "";
    }
    if (e.bytesAvailable > 0) {
      this._chatSizePreference = e.readInteger();
    } else {
      this._chatSizePreference = 0;
    }
    if (e.bytesAvailable > 0) {
      this._chatMode = e.readInteger();
      this._freeFlowChatDisabled = this._chatMode !== RoomChatSettings.CHAT_MODE_FREE_FLOW;
    } else {
      this._chatMode = RoomChatSettings.CHAT_MODE_FREE_FLOW;
    }
    if (e.bytesAvailable > 0) {
      this._chatBubbleWidth = e.readInteger();
    } else {
      this._chatBubbleWidth = RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL;
    }
    if (e.bytesAvailable > 0) {
      this._chatScrollSpeed = e.readInteger();
    } else {
      this._chatScrollSpeed = RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL;
    }
    if (e.bytesAvailable > 0) {
      this._onlineIndicatorPreference = e.readInteger();
    } else {
      this._onlineIndicatorPreference = 0;
    }
    this._r45bfdf35620222 = e.bytesAvailable > 0 ? e.readInteger() : 0;
    this._rdc9f11e338ebd1 = e.bytesAvailable > 0 ? e.readInteger() : -1;
    return true;
  }
};
