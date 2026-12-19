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
  _r0552acefbd38e5 = -1;
  get _re501caddaed1ec() {
    return this._r0552acefbd38e5;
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
    this._r0552acefbd38e5 = -1;
    return true;
  }
  parse(e) {
    if (!e) return false;
    this._userId = e.readInteger();
    this._text = e.readString();
    this._gesture = e.readInteger();
    this._styleId = e.readInteger();
    let t = e.readInteger();
    if (t > 0) {
      this._links = [];
      for (let r = 0; r < t; r++) this._links.push([e.readString(), e.readString(), e.readBoolean()]);
    }
    this._trackingId = e.readInteger();
    if (e.bytesAvailable) {
      this._receiverRoomIndex = e.readInteger();
    }
    if (e.bytesAvailable) {
      this._chatBubbleWidthOverride = e.readInteger();
    }
    if (e.bytesAvailable) {
      this._hideUsername = e.readBoolean();
    }
    if (e.bytesAvailable >= 8) {
      let r = e.readInteger();
      let a = e.readInteger();
      let s = e.bytesAvailable >= 4;
      if (s) {
        this._r0552acefbd38e5 = e.readInteger();
      }
      if (!s || r !== -1 || a !== -1) {
        this._location = new FlashPoint(r, a);
      }
    }
    return true;
  }
};
