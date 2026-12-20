var UserDataManager = class UserDataManager {
  static {
    __name(this, "UserDataManager");
  }
  static TYPE_USER = 1;
  static TYPE_PET = 2;
  static TYPE_BOT = 3;
  static TYPE_RENTABLE_BOT = 4;
  _userDataByType = new HabboMap();
  _userDataByRoomIndex = new HabboMap();
  _userSelectedBadges = new HabboMap();
  _connection = null;
  set connection(connection) {
    this._connection = connection;
  }
  _r3cc072a2aaaf13() {
    this._userDataByType.reset();
    this._userDataByRoomIndex.reset();
  }
  dispose() {
    this._connection = null;
    this._userDataByType.dispose();
    this._userDataByRoomIndex.dispose();
    this._userSelectedBadges.dispose();
  }
  getUserData(webId) {
    return this.getUserDataByType(webId, UserDataManager.TYPE_USER);
  }
  getUserDataByType(webId, type) {
    return this._userDataByType.getValue(type)?.getValue(webId) ?? null;
  }
  getUserDataByIndex(roomIndex) {
    return this._userDataByRoomIndex.getValue(roomIndex) ?? null;
  }
  getUserDataByName(name) {
    for (let userData of this._userDataByRoomIndex.getValues()) if (userData?.name === name) return userData;
    return null;
  }
  getUserSelectedBadges(userId) {
    return this._userSelectedBadges.getValue(userId) ?? [];
  }
  requestUserSelectedBadges(userId) {
    if (this._connection != null) {
      this._connection.send(new GetSelectedBadgesMessageComposer(userId));
    }
  }
  getUserSelectedBadgeCodes(userId) {
    let userSelectedBadges = this.getUserSelectedBadges(userId);
    if (userSelectedBadges.length === 0) return [];
    let badgeCodes = [];
    for (let badge of userSelectedBadges)
      if (badge != null && badge.slotIndex >= 0) {
        badgeCodes[badge.slotIndex] = badge.badgeCode;
      }
    return badgeCodes;
  }
  setUserData(userData) {
    if (userData == null) return;
    this.removeUserDataByRoomIndex(userData.roomObjectId);
    let userDataOfType = this._userDataByType.getValue(userData.type);
    if (userDataOfType == null) {
      userDataOfType = new HabboMap();
      this._userDataByType.add(userData.type, userDataOfType);
    }
    userDataOfType.add(userData.webID, userData);
    this._userDataByRoomIndex.add(userData.roomObjectId, userData);
  }
  removeUserDataByRoomIndex(roomIndex) {
    let userData = this._userDataByRoomIndex.remove(roomIndex);
    if (userData != null) {
      this._userDataByType.getValue(userData.type)?.remove(userData.webID);
    }
  }
  setUserSelectedBadges(userId, badges) {
    let selectedBadges = [];
    for (let i = 0; i < (badges?.length ?? 0); i++) {
      let badge = badges[i];
      if (badge instanceof SelectedBadgeData) {
        selectedBadges.push(badge);
        continue;
      }
      if (typeof badge == "string" && badge.length > 0) {
        selectedBadges.push(new SelectedBadgeData(i + 1, badge, 0, 0));
      }
    }
    this._userSelectedBadges.remove(userId);
    this._userSelectedBadges.add(userId, selectedBadges);
  }
  updateUserSelectedBadges(userId, badges) {
    this.setUserSelectedBadges(userId, badges);
  }
  updateFigure(roomIndex, figure, sex, hasSaddle, isRiding) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.figure = figure;
      userDataByIndex.sex = sex;
      userDataByIndex.hasSaddle = hasSaddle;
      userDataByIndex.isRiding = isRiding;
    }
  }
  updatePetLevel(roomIndex, petLevel) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.petLevel = petLevel;
    }
  }
  updatePetBreedingStatus(roomIndex, canBreed, canHarvest, canRevive, hasBreedingPermission) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.canBreed = canBreed;
      userDataByIndex.canHarvest = canHarvest;
      userDataByIndex.canRevive = canRevive;
      userDataByIndex.hasBreedingPermission = hasBreedingPermission;
    }
  }
  updateCustom(roomIndex, custom) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.custom = custom;
    }
  }
  updateAchievementScore(roomIndex, achievementScore) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.achievementScore = achievementScore;
    }
  }
  updateBadgesRank(roomIndex, badgesRank) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.badgesRank = badgesRank;
    }
  }
  updateNameByIndex(roomIndex, name) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.name = name;
    }
  }
  markAsBlocked(roomIndex, isBlocked = true) {
    let userDataByIndex = this.getUserDataByIndex(roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.isBlocked = isBlocked;
    }
  }
  getPetUserData(webId) {
    return this.getUserDataByType(webId, UserDataManager.TYPE_PET);
  }
  getRentableBotUserData(webId) {
    return this.getUserDataByType(webId, UserDataManager.TYPE_RENTABLE_BOT);
  }
  requestPetInfo(webId) {
    let petUserData = this.getPetUserData(webId);
    if (petUserData != null && this._connection != null) {
      this._connection.send(new GetPetInfoMessageComposer(petUserData.webID));
    }
  }
  getAllUserIds() {
    let userIds = [];
    for (let userData of this._userDataByRoomIndex.getValues())
      if (userData != null) {
        userIds.push(userData.webID);
      }
    return userIds;
  }
};
