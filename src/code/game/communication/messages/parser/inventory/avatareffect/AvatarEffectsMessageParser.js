var AvatarEffectsMessageParser = class {
  static {
    __name(this, "AvatarEffectsMessageParser");
  }
  _effects = null;
  flush() {
    this._effects = null;
    return true;
  }
  parse(wrapper) {
    this._effects = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let avatarEffect = new AvatarEffect();
      avatarEffect.type = wrapper.readInteger();
      avatarEffect.subType = wrapper.readInteger();
      avatarEffect.duration = wrapper.readInteger();
      avatarEffect.inactiveEffectsInInventory = wrapper.readInteger();
      avatarEffect.secondsLeftIfActive = wrapper.readInteger();
      avatarEffect.isPermanent = wrapper.readBoolean();
      this._effects.push(avatarEffect);
    }
    return true;
  }
  get effects() {
    return this._effects;
  }
};
