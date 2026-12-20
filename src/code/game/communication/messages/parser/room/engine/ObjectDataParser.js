var ObjectDataParser = class ObjectDataParser {
  static {
    __name(this, "ObjectDataParser");
  }
  static parseObjectData(wrapper) {
    if (!wrapper) return null;
    let id = wrapper.readInteger();
    let objectMessageData = new ObjectMessageData(id);
    let type = wrapper.readInteger();
    objectMessageData.type = type;
    objectMessageData.x = wrapper.readInteger();
    objectMessageData.y = wrapper.readInteger();
    objectMessageData.dir = (wrapper.readInteger() % 8) * 45;
    objectMessageData.z = Number(wrapper.readString());
    objectMessageData.sizeZ = Number(wrapper.readString());
    objectMessageData.extra = wrapper.readInteger();
    objectMessageData.data = ObjectDataParser.parseStuffData(wrapper);
    let legacyState = Number.parseFloat(objectMessageData.data.getLegacyString());
    if (!Number.isNaN(legacyState)) {
      objectMessageData.state = Number.parseInt(objectMessageData.data.getLegacyString(), 10);
    }
    objectMessageData.expiryTime = wrapper.readInteger();
    objectMessageData.usagePolicy = wrapper.readInteger();
    objectMessageData.ownerId = wrapper.readInteger();
    if (type < 0) {
      objectMessageData.staticClass = wrapper.readString();
    }
    return objectMessageData;
  }
  static parseStuffData(wrapper) {
    let stuffDataType = wrapper.readInteger();
    let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(stuffDataType);
    if (!stuffDataWrapperForType) throw new Error(`Unsupported stuff data type: ${stuffDataType}`);
    stuffDataWrapperForType.initializeFromIncomingMessage(wrapper);
    return stuffDataWrapperForType;
  }
};
