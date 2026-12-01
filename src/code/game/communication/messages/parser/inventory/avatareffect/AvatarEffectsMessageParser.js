var AvatarEffectsMessageParser = class {
  static {
    __name(this, "AvatarEffectsMessageParser");
  }
  _effects = null;
  flush() {
    this._effects = null;
    return true;
  }
  parse(e) {
    this._effects = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new AvatarEffect();
      a.type = e.readInteger();
      a.subType = e.readInteger();
      a.duration = e.readInteger();
      a.inactiveEffectsInInventory = e.readInteger();
      a.secondsLeftIfActive = e.readInteger();
      a.isPermanent = e.readBoolean();
      this._effects.push(a);
    }
    return true;
  }
  get effects() {
    return this._effects;
  }
};
