var HallOfFameEntryData = class {
  static {
    __name(this, "HallOfFameEntryData");
  }
  userId;
  userName;
  figure;
  rank;
  currentScore;
  constructor(e) {
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figure = e.readString();
    this.rank = e.readInteger();
    this.currentScore = e.readInteger();
  }
};
