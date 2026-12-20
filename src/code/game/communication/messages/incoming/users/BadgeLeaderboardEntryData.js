var BadgeLeaderboardEntryData = class {
  static {
    __name(this, "BadgeLeaderboardEntryData");
  }
  userId;
  userName;
  figureString;
  rank;
  score;
  constructor(wrapper) {
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    this.figureString = wrapper.readString();
    this.rank = wrapper.readInteger();
    this.score = wrapper.readInteger();
  }
};
