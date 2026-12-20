var GiftWrappingConfigurationParser = class {
  static {
    __name(this, "GiftWrappingConfigurationParser");
  }
  isWrappingEnabled = false;
  wrappingPrice = 0;
  stuffTypes = [];
  boxTypes = [];
  ribbonTypes = [];
  defaultStuffTypes = [];
  flush() {
    return true;
  }
  parse(wrapper) {
    this.stuffTypes = [];
    this.boxTypes = [];
    this.ribbonTypes = [];
    this.defaultStuffTypes = [];
    this.isWrappingEnabled = wrapper.readBoolean();
    this.wrappingPrice = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.stuffTypes.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.boxTypes.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.ribbonTypes.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.defaultStuffTypes.push(wrapper.readInteger());
    return true;
  }
};
