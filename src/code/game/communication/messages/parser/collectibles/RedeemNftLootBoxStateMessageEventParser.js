var RedeemNftLootBoxStateMessageEventParser = class {
  static {
    __name(this, "RedeemNftLootBoxStateMessageEventParser");
  }
  _state = -1;
  _openerAvatarId = -1;
  _reward = null;
  get start() {
    return this._state === 0;
  }
  get finish() {
    return this._state === 1;
  }
  get state() {
    return this._state;
  }
  get openerAvatarId() {
    return this._openerAvatarId;
  }
  get reward() {
    return this._reward;
  }
  flush() {
    this._state = -1;
    this._openerAvatarId = -1;
    this._reward = null;
    return true;
  }
  parse(wrapper) {
    this._state = wrapper.readShort();
    this._openerAvatarId = wrapper.readInteger();
    this._reward = new CollectibleBaseItem(wrapper);
    return true;
  }
};
