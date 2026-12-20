var ObjectDataParser = class ObjectDataParser {
  static {
    __name(this, "ObjectDataParser");
  }
  static parseObjectData(e) {
    if (!e) return null;
    let t = e.readInteger();
    let objectMessageData = new ObjectMessageData(t);
    let a = e.readInteger();
    objectMessageData.type = a;
    objectMessageData.x = e.readInteger();
    objectMessageData.y = e.readInteger();
    objectMessageData.dir = (e.readInteger() % 8) * 45;
    objectMessageData.z = Number(e.readString());
    objectMessageData.sizeZ = Number(e.readString());
    objectMessageData.extra = e.readInteger();
    objectMessageData.data = ObjectDataParser.parseStuffData(e);
    let s = Number.parseFloat(objectMessageData.data.getLegacyString());
    if (!Number.isNaN(s)) {
      objectMessageData.state = Number.parseInt(objectMessageData.data.getLegacyString(), 10);
    }
    objectMessageData.expiryTime = e.readInteger();
    objectMessageData.usagePolicy = e.readInteger();
    objectMessageData.ownerId = e.readInteger();
    if (a < 0) {
      objectMessageData.staticClass = e.readString();
    }
    return objectMessageData;
  }
  static parseStuffData(e) {
    let t = e.readInteger();
    let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(t);
    if (!stuffDataWrapperForType) throw new Error(`Unsupported stuff data type: ${t}`);
    stuffDataWrapperForType.initializeFromIncomingMessage(e);
    return stuffDataWrapperForType;
  }
};
