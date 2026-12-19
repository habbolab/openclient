var RoomUsersHandler = class extends BaseHandler {
  static {
    __name(this, "RoomUsersHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new UsersMessageEvent((r) => this.onUsers(r)));
    e.addMessageEvent(new UserUpdateMessageEvent((r) => this.onUserUpdate(r)));
    e.addMessageEvent(new UserRemoveMessageEvent((r) => this.onUserRemove(r)));
    e.addMessageEvent(new HabboUserBadgesMessageEvent((r) => this.onUserBadges(r)));
    e.addMessageEvent(new DoorbellMessageEvent((r) => this.onDoorbell(r)));
    e.addMessageEvent(new UserChangeMessageEvent((r) => this.onUserChange(r)));
    e.addMessageEvent(new UserNameChangedMessageEvent((r) => this.onUserNameChange(r)));
    e.addMessageEvent(new UserObjectEvent((r) => this.onUserObject(r)));
    e.addMessageEvent(new PetInfoMessageEvent((r) => this.onPetInfo(r)));
    e.addMessageEvent(new PetCommandsMessageEvent((r) => this.handlePetPlacingError(r)));
    e.addMessageEvent(new PetPlacingErrorEvent((r) => this._r7c0e070eb7f25e(r)));
    e.addMessageEvent(new PetFigureUpdateEvent((r) => this.onPetFigureUpdate(r)));
    e.addMessageEvent(new PetBreedingResultEvent((r) => this.onPetBreedingResult(r)));
    e.addMessageEvent(new PetBreedingEvent((r) => this.onPetBreedingEvent(r)));
    e.addMessageEvent(new PetStatusUpdateEvent((r) => this.onPetStatusUpdate(r)));
    e.addMessageEvent(new PetLevelUpdateEvent((r) => this.onPetLevelUpdate(r)));
    e.addMessageEvent(new ConfirmBreedingRequestEvent((r) => this.onNestBreedingSuccess(r)));
    e.addMessageEvent(new ConfirmBreedingResultEvent((r) => this.onBotError(r)));
    e.addMessageEvent(new NestBreedingSuccessEvent((r) => this.onFriendRequest(r)));
    e.addMessageEvent(new BotErrorEvent((r) => this.onRoomUserNewFriendRequest(r)));
    e.addMessageEvent(new NewFriendRequestEvent((r) => this._r641883411516b0(r)));
    e.addMessageEvent(new DanceMessageEvent((r) => this.onDance(r)));
    e.addMessageEvent(new FavoriteMembershipUpdateMessageEvent((r) => this.onFavoriteMembershipUpdate(r)));
    e.addMessageEvent(new BlockUserUpdateMessageEvent((r) => this.onBlockUserUpdate(r)));
  }
  getSession() {
    return this.listener?.getSession(this._sessionRoomId) ?? null;
  }
  onFavoriteMembershipUpdate(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = r.userDataManager.getUserDataByIndex(t.roomIndex);
    if (a != null) {
      a.groupID = `${t.habboGroupId}`;
      a.groupName = t.habboGroupName;
      this.dispatch(
        new RoomSessionFavouriteGroupUpdateEvent(r, t.roomIndex, t.habboGroupId, t.status, t.habboGroupName),
      );
    }
  }
  onUserUpdate(e) {
    let t = this.getSession();
    let r = e.getParser();
    if (!(!t || !r))
      for (let a = 0; a < r.userUpdateCount; a++) {
        let s = r.getUserUpdateData(a);
        if (!s) continue;
        let o = t.userDataManager.getUserDataByIndex(s.id);
        if (o) {
          o._r4bf070f206f77c = s._r4bf070f206f77c;
        }
      }
  }
  onUsers(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = false;
    let s = [];
    for (let o = 0; o < t.getUserCount(); o++) {
      let d = t.getUser(o);
      if (d == null) continue;
      let c = new UserData(d.roomIndex);
      c.name = d.name;
      c.custom = d.custom;
      c.achievementScore = d.achievementScore;
      c.badgesRank = d.badgesRank;
      c.collectibles = d.collectibles;
      c.figure = d.figure;
      c.type = d.userType;
      c.webID = d.webID;
      c.groupID = d.groupID;
      c.groupName = d.groupName;
      c.groupStatus = d.groupStatus;
      c._r4bf070f206f77c = d._r4bf070f206f77c;
      c.sex = d.sex;
      c.ownerId = d.ownerId;
      c.ownerName = d.ownerName;
      c.rarityLevel = d.rarityLevel;
      c.hasSaddle = d.hasSaddle;
      c.isRiding = d.isRiding;
      c.canBreed = d.canBreed;
      c.canHarvest = d.canHarvest;
      c.canRevive = d.canRevive;
      c.hasBreedingPermission = d.hasBreedingPermission;
      c.petLevel = d.petLevel;
      c.botSkills = d.botSkills ?? [];
      c.isModerator = d.isModerator;
      if (d.userType === 4 && d.ownerId === -1 && d.name === "Macklebee") {
        a = true;
      }
      if (r.userDataManager.getUserData(d.roomIndex) == null) {
        s.push(c);
      }
      r.userDataManager.setUserData(c);
    }
    if (a) {
      RoomShakingEffect.init(250, 5e3);
      RoomShakingEffect.turnVisualizationOn();
    }
    this.dispatch(new RoomSessionUserDataUpdateEvent(r, s));
  }
  onBlockUserUpdate(e) {
    let t = this.getSession();
    if (t == null) return;
    let r = t.userDataManager.getUserData(e.userId);
    if (r != null) {
      t.userDataManager.markAsBlocked(r.roomObjectId, e.result === BlockUserUpdateMessageEvent.BLOCKED);
    }
  }
  onUserRemove(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      r.userDataManager.removeUserDataByRoomIndex(t.id);
    }
  }
  onUserBadges(e) {
    let t = this.getSession();
    if (t != null) {
      t.userDataManager.setUserSelectedBadges(e.userId, e.selectedBadges);
      this.dispatch(new RoomSessionUserBadgesEvent(t, e.userId, e.selectedBadges));
    }
  }
  onDoorbell(e) {
    if (e.userName == null || e.userName === "") return;
    let t = this.getSession();
    if (t != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.DOORBELL, t, e.userName));
    }
  }
  onUserChange(e) {
    let t = this.getSession();
    if (t == null || e.id < 0) return;
    t.userDataManager.updateFigure(e.id, e.figure, e.sex, false, false);
    t.userDataManager.updateCustom(e.id, e.customInfo);
    t.userDataManager.updateAchievementScore(e.id, e.achievementScore);
    t.userDataManager.updateBadgesRank(e.id, e.badgesRank);
    let r = t.userDataManager.getUserDataByIndex(e.id);
    if (r != null) {
      r.collectibles = e.collectibles;
    }
    this.dispatch(
      new RoomSessionUserFigureUpdateEvent(
        t,
        e.id,
        e.figure,
        e.sex,
        e.customInfo ?? "",
        e.achievementScore,
        e.badgesRank,
      ),
    );
  }
  onUserNameChange(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      r.userDataManager.updateNameByIndex(t.id, t.newName);
    }
  }
  onUserObject(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || t.name === "" || r == null) return;
    let a = r.userDataManager.getUserData(t.id);
    if (a != null && a.name !== t.name) {
      r.userDataManager.updateNameByIndex(a.roomObjectId, t.name);
    }
  }
  onPetInfo(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = new PetInfo();
    a.petId = t.petId;
    a.level = t.level;
    a.levelMax = t.maxLevel;
    a.experience = t.experience;
    a.experienceMax = t.experienceRequiredToLevel;
    a.energy = t.energy;
    a.energyMax = t.maxEnergy;
    a.nutrition = t.nutrition;
    a.nutritionMax = t.maxNutrition;
    a.ownerId = t.ownerId;
    a.ownerName = t.ownerName;
    a.respect = t.respect;
    a.age = t.age;
    a.breedId = t.breedId;
    a.hasFreeSaddle = t.hasFreeSaddle;
    a.isRiding = t.isRiding;
    a.canBreed = t.canBreed;
    a.canHarvest = t.canHarvest;
    a.rarityLevel = t.rarityLevel;
    a.canRevive = t.canRevive;
    a.skillTresholds = t.skillTresholds;
    a.accessRights = t.accessRights;
    a.maxWellBeingSeconds = t.maxWellBeingSeconds;
    a.remainingWellBeingSeconds = t.remainingWellBeingSeconds;
    a.remainingGrowingSeconds = t.remainingGrowingSeconds;
    a.hasBreedingPermission = t.hasBreedingPermission;
    this.dispatch(new RoomSessionPetInfoUpdateEvent(r, a));
  }
  onPetFigureUpdate(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = t.figureData;
    if (a == null) return;
    let s = a.figureString;
    r.userDataManager.updateFigure(t.roomIndex, s, "", t.hasSaddle, t.isRiding);
    this.dispatch(new RoomSessionPetFigureUpdateEvent(r, t.petId, s));
  }
  onPetBreedingResult(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null && t.resultData != null && t.otherResultData != null) {
      this.dispatch(new RoomSessionPetBreedingResultEvent(r, t.resultData, t.otherResultData));
    }
  }
  onNestBreedingSuccess(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null && t.pet1 != null && t.pet2 != null) {
      this.dispatch(
        new RoomSessionConfirmPetBreedingEvent(r, t.nestId, t.pet1, t.pet2, t.rarityCategories, t.resultPetType),
      );
    }
  }
  onBotError(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      this.dispatch(new RoomSessionConfirmPetBreedingResultEvent(r, t.breedingNestStuffId, t.result));
    }
  }
  onFriendRequest(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      this.dispatch(new RoomSessionNestBreedingSuccessEvent(r, t.petId, t.rarityCategory));
    }
  }
  onPetBreedingEvent(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      this.dispatch(new RoomSessionPetBreedingEvent(r, t.state, t.ownPetId, t.otherPetId));
    }
  }
  onPetStatusUpdate(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (!(t == null || r == null)) {
      r.userDataManager.updatePetBreedingStatus(
        t.roomIndex,
        t.canBreed,
        t.canHarvest,
        t.canRevive,
        t.hasBreedingPermission,
      );
      this.dispatch(
        new RoomSessionPetStatusUpdateEvent(r, t.petId, t.canBreed, t.canHarvest, t.canRevive, t.hasBreedingPermission),
      );
    }
  }
  onPetLevelUpdate(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (!(t == null || r == null)) {
      r.userDataManager.updatePetLevel(t.roomIndex, t.level);
      this.dispatch(new RoomSessionPetLevelUpdateEvent(r, t.petId, t.level));
    }
  }
  handlePetPlacingError(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      this.dispatch(new RoomSessionPetCommandsUpdateEvent(r, t.petId, t.allCommands ?? [], t.enabledCommands ?? []));
    }
  }
  _r7c0e070eb7f25e(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = null;
    switch (t.errorCode) {
      case 0:
        a = RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL;
        break;
      case 1:
        a = RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT;
        break;
      case 2:
        a = RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS;
        break;
      case 3:
        a = RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET;
        break;
      case 4:
        a = RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET;
        break;
      case 5:
        a = RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS;
        break;
    }
    if (a != null) {
      this.dispatch(new RoomSessionErrorMessageEvent(a, r));
    }
  }
  onRoomUserNewFriendRequest(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t == null || r == null) return;
    let a = null;
    switch (t.errorCode) {
      case 0:
        a = RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL;
        break;
      case 1:
        a = RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT;
        break;
      case 2:
        a = RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED;
        break;
      case 3:
        a = RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT;
        break;
      case 4:
        a = RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED;
        break;
    }
    if (a != null) {
      this.dispatch(new RoomSessionErrorMessageEvent(a, r));
    }
  }
  _r641883411516b0(e) {
    let t = e.getParser();
    let r = this.getSession();
    let a = t?.req;
    if (r != null && a != null) {
      this.dispatch(new RoomSessionFriendRequestEvent(r, a.requestId, a.requestId, a.requesterName));
    }
  }
  onDance(e) {
    let t = e.getParser();
    let r = this.getSession();
    if (t != null && r != null) {
      this.dispatch(new RoomSessionDanceEvent(r, t.userId, t.danceStyle));
    }
  }
};
