var ChatMessageParser = class {
  static {
    __name(this, "ChatMessageParser");
  }
  _userId = 0;
  _text = "";
  _links = null;
  _gesture = 0;
  _trackingId = -1;
  _styleId = 0;
  _receiverRoomIndex = -1;
  _chatBubbleWidthOverride = RoomChatSettings.CHAT_BUBBLE_WIDTH_NO_OVERRIDE;
  _hideUsername = false;
  _speechVisibility = -1;
  get speechVisibility() {
    return this._speechVisibility;
  }
  _location = null;
  get userId() {
    return this._userId;
  }
  get text() {
    return this._text;
  }
  get links() {
    return this._links;
  }
  get gesture() {
    return this._gesture;
  }
  get trackingId() {
    return this._trackingId;
  }
  get styleId() {
    return this._styleId;
  }
  get receiverRoomIndex() {
    return this._receiverRoomIndex;
  }
  get chatBubbleWidthOverride() {
    return this._chatBubbleWidthOverride;
  }
  get hideUsername() {
    return this._hideUsername;
  }
  get location() {
    return this._location;
  }
  flush() {
    this._userId = 0;
    this._text = "";
    this._gesture = 0;
    this._links = null;
    this._trackingId = -1;
    this._styleId = 0;
    this._receiverRoomIndex = -1;
    this._chatBubbleWidthOverride = RoomChatSettings.CHAT_BUBBLE_WIDTH_NO_OVERRIDE;
    this._hideUsername = false;
    this._location = null;
    this._speechVisibility = -1;
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._userId = wrapper.readInteger();
    this._text = wrapper.readString();
    this._gesture = wrapper.readInteger();
    this._styleId = wrapper.readInteger();
    let linkCount = wrapper.readInteger();
    if (linkCount > 0) {
      this._links = [];
      for (let i = 0; i < linkCount; i++)
        this._links.push([wrapper.readString(), wrapper.readString(), wrapper.readBoolean()]);
    }
    this._trackingId = wrapper.readInteger();
    if (wrapper.bytesAvailable) {
      this._receiverRoomIndex = wrapper.readInteger();
    }
    if (wrapper.bytesAvailable) {
      this._chatBubbleWidthOverride = wrapper.readInteger();
    }
    if (wrapper.bytesAvailable) {
      this._hideUsername = wrapper.readBoolean();
    }
    if (wrapper.bytesAvailable >= 8) {
      let locationX = wrapper.readInteger();
      let locationY = wrapper.readInteger();
      let hasExtraValue = wrapper.bytesAvailable >= 4;
      if (hasExtraValue) {
        this._speechVisibility = wrapper.readInteger();
      }
      if (!hasExtraValue || locationX !== -1 || locationY !== -1) {
        this._location = new FlashPoint(locationX, locationY);
      }
    }
    return true;
  }
};
