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
  parse(e) {
    this.stuffTypes = [];
    this.boxTypes = [];
    this.ribbonTypes = [];
    this.defaultStuffTypes = [];
    this.isWrappingEnabled = e.readBoolean();
    this.wrappingPrice = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.stuffTypes.push(e.readInteger());
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.boxTypes.push(e.readInteger());
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.ribbonTypes.push(e.readInteger());
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.defaultStuffTypes.push(e.readInteger());
    return true;
  }
};
