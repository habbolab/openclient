var VariableFxConfigsMessageParser = class {
  static {
    __name(this, "VariableFxConfigsMessageParser");
  }
  _configs = [];
  flush() {
    this._configs = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._configs = [];
    for (let i = 0; i < count; i++) {
      let habboMap = new HabboMap();
      let configId = wrapper.readInteger();
      let isUserFx = wrapper.readBoolean();
      let showMode = wrapper.readInteger();
      let showOnChangeMask = wrapper.readInteger();
      let showOnMouseHover = wrapper.readBoolean();
      let showDuration = wrapper.readInteger();
      let categoryId = wrapper.readInteger();
      let variableFxStyleId = wrapper.readInteger();
      let colorId = wrapper.readInteger();
      let widthId = wrapper.readInteger();
      let rendererId = wrapper.readInteger();
      let defaultMinValue = wrapper.readLong();
      let defaultMaxValue = wrapper.readLong();
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) habboMap.add(wrapper.readString(), wrapper.readString());
      this._configs.push(
        new VariableFxConfigUpdateData(
          configId,
          isUserFx,
          showMode,
          showOnChangeMask,
          showOnMouseHover,
          showDuration,
          categoryId,
          variableFxStyleId,
          colorId,
          widthId,
          rendererId,
          defaultMinValue,
          defaultMaxValue,
          habboMap,
        ),
      );
    }
    return true;
  }
  get configs() {
    return this._configs;
  }
};
