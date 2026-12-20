var SetChatStylePreferenceComposer = class {
  static {
    __name(this, "SetChatStylePreferenceComposer");
  }
  _array = [];
  constructor(chatStyle, chatFontSizeMode = 0) {
    this._array.push(chatStyle);
    this._array.push(chatFontSizeMode);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
