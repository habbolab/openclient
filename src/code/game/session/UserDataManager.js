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
  getUserData(e) {
    return this.getUserDataByType(e, UserDataManager.TYPE_USER);
  }
  getUserDataByType(e, t) {
    return this._userDataByType.getValue(t)?.getValue(e) ?? null;
  }
  getUserDataByIndex(e) {
    return this._userDataByRoomIndex.getValue(e) ?? null;
  }
  getUserDataByName(e) {
    for (let t of this._userDataByRoomIndex.getValues()) if (t?.name === e) return t;
    return null;
  }
  getUserSelectedBadges(e) {
    return this._userSelectedBadges.getValue(e) ?? [];
  }
  requestUserSelectedBadges(e) {
    if (this._connection != null) {
      this._connection.send(new GetSelectedBadgesMessageComposer(e));
    }
  }
  getUserSelectedBadgeCodes(e) {
    let userSelectedBadges = this.getUserSelectedBadges(e);
    if (userSelectedBadges.length === 0) return [];
    let r = [];
    for (let a of userSelectedBadges)
      if (a != null && a.slotIndex >= 0) {
        r[a.slotIndex] = a.badgeCode;
      }
    return r;
  }
  setUserData(userData) {
    if (userData == null) return;
    this.removeUserDataByRoomIndex(userData.roomObjectId);
    let t = this._userDataByType.getValue(userData.type);
    if (t == null) {
      t = new HabboMap();
      this._userDataByType.add(userData.type, t);
    }
    t.add(userData.webID, userData);
    this._userDataByRoomIndex.add(userData.roomObjectId, userData);
  }
  removeUserDataByRoomIndex(e) {
    let t = this._userDataByRoomIndex.remove(e);
    if (t != null) {
      this._userDataByType.getValue(t.type)?.remove(t.webID);
    }
  }
  setUserSelectedBadges(e, t) {
    let r = [];
    for (let i = 0; i < (t?.length ?? 0); i++) {
      let s = t[i];
      if (s instanceof SelectedBadgeData) {
        r.push(s);
        continue;
      }
      if (typeof s == "string" && s.length > 0) {
        r.push(new SelectedBadgeData(i + 1, s, 0, 0));
      }
    }
    this._userSelectedBadges.remove(e);
    this._userSelectedBadges.add(e, r);
  }
  updateUserSelectedBadges(e, t) {
    this.setUserSelectedBadges(e, t);
  }
  updateFigure(e, t, r, a, s) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.figure = t;
      userDataByIndex.sex = r;
      userDataByIndex.hasSaddle = a;
      userDataByIndex.isRiding = s;
    }
  }
  updatePetLevel(e, t) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.petLevel = t;
    }
  }
  updatePetBreedingStatus(e, t, r, a, s) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.canBreed = t;
      userDataByIndex.canHarvest = r;
      userDataByIndex.canRevive = a;
      userDataByIndex.hasBreedingPermission = s;
    }
  }
  updateCustom(e, t) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.custom = t;
    }
  }
  updateAchievementScore(e, t) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.achievementScore = t;
    }
  }
  updateBadgesRank(e, t) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.badgesRank = t;
    }
  }
  updateNameByIndex(e, t) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.name = t;
    }
  }
  markAsBlocked(e, t = true) {
    let userDataByIndex = this.getUserDataByIndex(e);
    if (userDataByIndex != null) {
      userDataByIndex.isBlocked = t;
    }
  }
  getPetUserData(e) {
    return this.getUserDataByType(e, UserDataManager.TYPE_PET);
  }
  getRentableBotUserData(e) {
    return this.getUserDataByType(e, UserDataManager.TYPE_RENTABLE_BOT);
  }
  requestPetInfo(e) {
    let petUserData = this.getPetUserData(e);
    if (petUserData != null && this._connection != null) {
      this._connection.send(new GetPetInfoMessageComposer(petUserData.webID));
    }
  }
  getAllUserIds() {
    let e = [];
    for (let t of this._userDataByRoomIndex.getValues())
      if (t != null) {
        e.push(t.webID);
      }
    return e;
  }
};
