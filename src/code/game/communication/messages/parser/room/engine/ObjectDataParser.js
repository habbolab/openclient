var ObjectDataParser = class ObjectDataParser {
  static {
    __name(this, "ObjectDataParser");
  }
  static parseObjectData(e) {
    if (!e) return null;
    let t = e.readInteger();
    let r = new ObjectMessageData(t);
    let a = e.readInteger();
    r.type = a;
    r.x = e.readInteger();
    r.y = e.readInteger();
    r.dir = (e.readInteger() % 8) * 45;
    r.z = Number(e.readString());
    r.sizeZ = Number(e.readString());
    r.extra = e.readInteger();
    r.data = ObjectDataParser.parseStuffData(e);
    let s = Number.parseFloat(r.data.getLegacyString());
    if (!Number.isNaN(s)) {
      r.state = Number.parseInt(r.data.getLegacyString(), 10);
    }
    r.expiryTime = e.readInteger();
    r.usagePolicy = e.readInteger();
    r.ownerId = e.readInteger();
    if (a < 0) {
      r.staticClass = e.readString();
    }
    return r;
  }
  static parseStuffData(e) {
    let t = e.readInteger();
    let r = StuffDataFactory.getStuffDataWrapperForType(t);
    if (!r) throw new Error(`Unsupported stuff data type: ${t}`);
    r.initializeFromIncomingMessage(e);
    return r;
  }
};
