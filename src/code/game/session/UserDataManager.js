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
  set connection(e) {
    this._connection = e;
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
    let t = this.getUserSelectedBadges(e);
    if (t.length === 0) return [];
    let r = [];
    for (let a of t)
      if (a != null && a.slotIndex >= 0) {
        r[a.slotIndex] = a.badgeCode;
      }
    return r;
  }
  setUserData(e) {
    if (e == null) return;
    this.removeUserDataByRoomIndex(e.roomObjectId);
    let t = this._userDataByType.getValue(e.type);
    if (t == null) {
      t = new HabboMap();
      this._userDataByType.add(e.type, t);
    }
    t.add(e.webID, e);
    this._userDataByRoomIndex.add(e.roomObjectId, e);
  }
  removeUserDataByRoomIndex(e) {
    let t = this._userDataByRoomIndex.remove(e);
    if (t != null) {
      this._userDataByType.getValue(t.type)?.remove(t.webID);
    }
  }
  setUserSelectedBadges(e, t) {
    let r = [];
    for (let a = 0; a < (t?.length ?? 0); a++) {
      let s = t[a];
      if (s instanceof SelectedBadgeData) {
        r.push(s);
        continue;
      }
      if (typeof s == "string" && s.length > 0) {
        r.push(new SelectedBadgeData(a + 1, s, 0, 0));
      }
    }
    this._userSelectedBadges.remove(e);
    this._userSelectedBadges.add(e, r);
  }
  updateUserSelectedBadges(e, t) {
    this.setUserSelectedBadges(e, t);
  }
  updateFigure(e, t, r, a, s) {
    let o = this.getUserDataByIndex(e);
    if (o != null) {
      o.figure = t;
      o.sex = r;
      o.hasSaddle = a;
      o.isRiding = s;
    }
  }
  updatePetLevel(e, t) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.petLevel = t;
    }
  }
  updatePetBreedingStatus(e, t, r, a, s) {
    let o = this.getUserDataByIndex(e);
    if (o != null) {
      o.canBreed = t;
      o.canHarvest = r;
      o.canRevive = a;
      o.hasBreedingPermission = s;
    }
  }
  updateCustom(e, t) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.custom = t;
    }
  }
  updateAchievementScore(e, t) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.achievementScore = t;
    }
  }
  updateBadgesRank(e, t) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.badgesRank = t;
    }
  }
  updateNameByIndex(e, t) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.name = t;
    }
  }
  markAsBlocked(e, t = true) {
    let r = this.getUserDataByIndex(e);
    if (r != null) {
      r.isBlocked = t;
    }
  }
  getPetUserData(e) {
    return this.getUserDataByType(e, UserDataManager.TYPE_PET);
  }
  getRentableBotUserData(e) {
    return this.getUserDataByType(e, UserDataManager.TYPE_RENTABLE_BOT);
  }
  requestPetInfo(e) {
    let t = this.getPetUserData(e);
    if (t != null && this._connection != null) {
      this._connection.send(new GetPetInfoMessageComposer(t.webID));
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
