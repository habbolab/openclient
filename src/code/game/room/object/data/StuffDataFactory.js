var StuffDataFactory = class {
  static {
    __name(this, "StuffDataFactory");
  }
  static getStuffDataWrapperForType(e) {
    let t = e & 255;
    let r = null;
    switch (t) {
      case LegacyStuffData.FORMAT_KEY:
        r = new LegacyStuffData();
        break;
      case MapStuffData.FORMAT_KEY:
        r = new MapStuffData();
        break;
      case StringArrayStuffData.FORMAT_KEY:
        r = new StringArrayStuffData();
        break;
      case VoteResultStuffData.FORMAT_KEY:
        r = new VoteResultStuffData();
        break;
      case StuffDataType.EMPTY_TYPE_KEY:
        r = new EmptyStuffData();
        break;
      case StuffDataType.INT_ARRAY_TYPE_KEY:
        r = new IntArrayStuffData();
        break;
      case StuffDataType.HIGHSCORE_TYPE_KEY:
        r = new HighScoreStuffData();
        break;
      case StuffDataType.CRACKABLE_TYPE_KEY:
        r = new CrackableStuffData();
        break;
    }
    if (r != null) {
      r.flags = e & 65280;
    }
    return r;
  }
};
