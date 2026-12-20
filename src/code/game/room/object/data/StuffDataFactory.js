var StuffDataFactory = class {
  static {
    __name(this, "StuffDataFactory");
  }
  static getStuffDataWrapperForType(typeAndFlags) {
    let formatKey = typeAndFlags & 255;
    let stuffData = null;
    switch (formatKey) {
      case LegacyStuffData.FORMAT_KEY:
        stuffData = new LegacyStuffData();
        break;
      case MapStuffData.FORMAT_KEY:
        stuffData = new MapStuffData();
        break;
      case StringArrayStuffData.FORMAT_KEY:
        stuffData = new StringArrayStuffData();
        break;
      case VoteResultStuffData.FORMAT_KEY:
        stuffData = new VoteResultStuffData();
        break;
      case StuffDataType.EMPTY_TYPE_KEY:
        stuffData = new EmptyStuffData();
        break;
      case StuffDataType.INT_ARRAY_TYPE_KEY:
        stuffData = new IntArrayStuffData();
        break;
      case StuffDataType.HIGHSCORE_TYPE_KEY:
        stuffData = new HighScoreStuffData();
        break;
      case StuffDataType.CRACKABLE_TYPE_KEY:
        stuffData = new CrackableStuffData();
        break;
    }
    if (stuffData != null) {
      stuffData.flags = typeAndFlags & 65280;
    }
    return stuffData;
  }
};
