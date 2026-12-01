var ExtendedProfileData = class ExtendedProfileData {
  static {
    __name(this, "ExtendedProfileData");
  }
  static ONLINE_STATUS_OFFLINE = 0;
  static ONLINE_STATUS_ONLINE = 1;
  static ONLINE_STATUS_HIDDEN = 2;
  userId;
  userName;
  figure;
  motto;
  creationDate;
  achievementScore;
  friendCount;
  isFriend;
  isFriendRequestSent;
  onlineStatus;
  guilds = [];
  lastAccessSinceInSeconds;
  openProfileWindow;
  _isHidden;
  _accountLevel;
  _secondaryLevel;
  _starGemCount;
  _profileIsAmbassador;
  banned;
  _totalBadges;
  achievementLevel;
  _badgeRarityCounts = [];
  totalBadgesRank;
  constructor(e) {
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figure = e.readString();
    this.motto = e.readString();
    this.creationDate = e.readString();
    this.achievementScore = e.readInteger();
    this.friendCount = e.readInteger();
    this.isFriend = e.readBoolean();
    this.isFriendRequestSent = e.readBoolean();
    this.onlineStatus = e.readByte();
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this.guilds.push(new HabboGroupEntryData(e));
    this.lastAccessSinceInSeconds = e.readInteger();
    this.openProfileWindow = e.readBoolean();
    this._isHidden = e.readBoolean();
    this._accountLevel = e.readInteger();
    this._secondaryLevel = e.readInteger();
    this._starGemCount = e.readInteger();
    this._profileIsAmbassador = e.readBoolean();
    this.banned = e.readBoolean();
    this._totalBadges = e.readInteger();
    this.achievementLevel = e.readInteger();
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._badgeRarityCounts.push(new BadgeRarityCountData(e.readByte(), e.readInteger()));
    this.totalBadgesRank = e.readInteger();
  }
  get isOnline() {
    return this.onlineStatus === ExtendedProfileData.ONLINE_STATUS_ONLINE;
  }
  getBadgeCountByRarityId(e) {
    for (let t of this._badgeRarityCounts) if (t.rarityId === e) return t.count;
    return 0;
  }
};
