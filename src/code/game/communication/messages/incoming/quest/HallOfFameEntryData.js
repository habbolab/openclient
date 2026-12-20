var HallOfFameEntryData = class {
  static {
    __name(this, "HallOfFameEntryData");
  }
  userId;
  userName;
  figure;
  rank;
  currentScore;
  constructor(wrapper) {
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    this.figure = wrapper.readString();
    this.rank = wrapper.readInteger();
    this.currentScore = wrapper.readInteger();
  }
};
