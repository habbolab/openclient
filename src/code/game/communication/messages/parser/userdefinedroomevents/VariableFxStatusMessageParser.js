var VariableFxStatusMessageParser = class {
  static {
    __name(this, "VariableFxStatusMessageParser");
  }
  _statuses = [];
  flush() {
    this._statuses = [];
    return true;
  }
  parse(wrapper) {
    let isInitialize = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this._statuses = [];
    for (let i = 0; i < count; i++) {
      let statusKey = wrapper.readString();
      let isInitializeEntry = wrapper.readBoolean() || isInitialize;
      let isUserEntity = wrapper.readBoolean();
      let entityId = wrapper.readInteger();
      let value = wrapper.readLong();
      let hasOverrides = wrapper.readBoolean();
      let overrideMinValue = null;
      let overrideMaxValue = null;
      if (hasOverrides) {
        overrideMinValue = wrapper.readLong();
        overrideMaxValue = wrapper.readLong();
      }
      let habboMap = new HabboMap();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) habboMap.add(wrapper.readString(), wrapper.readString());
      this._statuses.push(
        new VariableFxStatusUpdateData(
          statusKey,
          isInitializeEntry,
          isUserEntity,
          entityId,
          value,
          overrideMinValue,
          overrideMaxValue,
          habboMap,
        ),
      );
    }
    return true;
  }
  get statuses() {
    return this._statuses;
  }
};
