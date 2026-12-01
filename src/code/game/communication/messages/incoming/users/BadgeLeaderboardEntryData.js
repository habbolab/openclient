var BadgeLeaderboardEntryData = class {
  static {
    __name(this, "BadgeLeaderboardEntryData");
  }
  userId;
  userName;
  figureString;
  rank;
  score;
  constructor(e) {
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figureString = e.readString();
    this.rank = e.readInteger();
    this.score = e.readInteger();
  }
};
