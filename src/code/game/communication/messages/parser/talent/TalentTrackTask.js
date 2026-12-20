var TalentTrackTask = class TalentTrackTask {
  static {
    __name(this, "TalentTrackTask");
  }
  static AVATAR_LOOKS_1 = "ACH_AvatarLooks1";
  static EMAIL_VERIFICATION_1 = "ACH_EmailVerification1";
  static GUIDE_ADVERTISEMENT_READER_1 = "ACH_GuideAdvertisementReader1";
  static GUIDE_GROUP_MEMBER_1 = "ACH_GuideGroupMember1";
  static WAY_GRADUATE_1 = "ACH_HabboWayGraduate1";
  static ROOM_ENTRY_1 = "ACH_RoomEntry1";
  static ROOM_ENTRY_2 = "ACH_RoomEntry2";
  static SAFETY_QUIZ_GRADUATE_1 = "ACH_SafetyQuizGraduate1";
  _achievementId;
  _requiredLevel;
  _badgeCode;
  _state;
  _currentScore;
  _totalScore;
  constructor(wrapper) {
    this._achievementId = wrapper.readInteger();
    this._requiredLevel = wrapper.readInteger();
    this._badgeCode = wrapper.readString();
    this._state = wrapper.readInteger();
    this._currentScore = wrapper.readInteger();
    this._totalScore = wrapper.readInteger();
  }
  get state() {
    return this._state;
  }
  get achievementId() {
    return this._achievementId;
  }
  get requiredLevel() {
    return this._requiredLevel;
  }
  get badgeCode() {
    return this._badgeCode;
  }
  get currentScore() {
    return this._currentScore;
  }
  get totalScore() {
    return this._totalScore;
  }
  hasProgressDisplay() {
    switch (this.badgeCode) {
      case TalentTrackTask.WAY_GRADUATE_1:
      case TalentTrackTask.SAFETY_QUIZ_GRADUATE_1:
      case TalentTrackTask.EMAIL_VERIFICATION_1:
      case TalentTrackTask.AVATAR_LOOKS_1:
        return false;
      default:
        return true;
    }
  }
};
