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
  constructor(wrapper) {
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    this.figure = wrapper.readString();
    this.motto = wrapper.readString();
    this.creationDate = wrapper.readString();
    this.achievementScore = wrapper.readInteger();
    this.friendCount = wrapper.readInteger();
    this.isFriend = wrapper.readBoolean();
    this.isFriendRequestSent = wrapper.readBoolean();
    this.onlineStatus = wrapper.readByte();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.guilds.push(new HabboGroupEntryData(wrapper));
    this.lastAccessSinceInSeconds = wrapper.readInteger();
    this.openProfileWindow = wrapper.readBoolean();
    this._isHidden = wrapper.readBoolean();
    this._accountLevel = wrapper.readInteger();
    this._secondaryLevel = wrapper.readInteger();
    this._starGemCount = wrapper.readInteger();
    this._profileIsAmbassador = wrapper.readBoolean();
    this.banned = wrapper.readBoolean();
    this._totalBadges = wrapper.readInteger();
    this.achievementLevel = wrapper.readInteger();
    let badgeRarityCount = wrapper.readInteger();
    for (let i = 0; i < badgeRarityCount; i++)
      this._badgeRarityCounts.push(new BadgeRarityCountData(wrapper.readByte(), wrapper.readInteger()));
    this.totalBadgesRank = wrapper.readInteger();
  }
  get isOnline() {
    return this.onlineStatus === ExtendedProfileData.ONLINE_STATUS_ONLINE;
  }
  getBadgeCountByRarityId(rarityId) {
    for (let rarityCount of this._badgeRarityCounts) if (rarityCount.rarityId === rarityId) return rarityCount.count;
    return 0;
  }
};
