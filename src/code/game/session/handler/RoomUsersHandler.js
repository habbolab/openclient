var RoomUsersHandler = class extends BaseHandler {
  static {
    __name(this, "RoomUsersHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new UsersMessageEvent((event) => this.onUsers(event)));
    connection.addMessageEvent(new UserUpdateMessageEvent((event) => this.onUserUpdate(event)));
    connection.addMessageEvent(new UserRemoveMessageEvent((event) => this.onUserRemove(event)));
    connection.addMessageEvent(new HabboUserBadgesMessageEvent((event) => this.onUserBadges(event)));
    connection.addMessageEvent(new DoorbellMessageEvent((event) => this.onDoorbell(event)));
    connection.addMessageEvent(new UserChangeMessageEvent((event) => this.onUserChange(event)));
    connection.addMessageEvent(new UserNameChangedMessageEvent((event) => this.onUserNameChange(event)));
    connection.addMessageEvent(new UserObjectEvent((event) => this.onUserObject(event)));
    connection.addMessageEvent(new PetInfoMessageEvent((event) => this.onPetInfo(event)));
    connection.addMessageEvent(new PetCommandsMessageEvent((event) => this.handlePetPlacingError(event)));
    connection.addMessageEvent(new PetPlacingErrorEvent((event) => this._r7c0e070eb7f25e(event)));
    connection.addMessageEvent(new PetFigureUpdateEvent((event) => this.onPetFigureUpdate(event)));
    connection.addMessageEvent(new PetBreedingResultEvent((event) => this.onPetBreedingResult(event)));
    connection.addMessageEvent(new PetBreedingEvent((event) => this.onPetBreedingEvent(event)));
    connection.addMessageEvent(new PetStatusUpdateEvent((event) => this.onPetStatusUpdate(event)));
    connection.addMessageEvent(new PetLevelUpdateEvent((event) => this.onPetLevelUpdate(event)));
    connection.addMessageEvent(new ConfirmBreedingRequestEvent((event) => this.onNestBreedingSuccess(event)));
    connection.addMessageEvent(new ConfirmBreedingResultEvent((event) => this.onBotError(event)));
    connection.addMessageEvent(new NestBreedingSuccessEvent((event) => this.onFriendRequest(event)));
    connection.addMessageEvent(new BotErrorEvent((event) => this.onRoomUserNewFriendRequest(event)));
    connection.addMessageEvent(new NewFriendRequestEvent((event) => this._r641883411516b0(event)));
    connection.addMessageEvent(new DanceMessageEvent((event) => this.onDance(event)));
    connection.addMessageEvent(
      new FavoriteMembershipUpdateMessageEvent((event) => this.onFavoriteMembershipUpdate(event)),
    );
    connection.addMessageEvent(new BlockUserUpdateMessageEvent((event) => this.onBlockUserUpdate(event)));
  }
  getSession() {
    return this.listener?.getSession(this._sessionRoomId) ?? null;
  }
  onFavoriteMembershipUpdate(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let userDataByIndex = session.userDataManager.getUserDataByIndex(parser.roomIndex);
    if (userDataByIndex != null) {
      userDataByIndex.groupID = `${parser.habboGroupId}`;
      userDataByIndex.groupName = parser.habboGroupName;
      this.dispatch(
        new RoomSessionFavouriteGroupUpdateEvent(
          session,
          parser.roomIndex,
          parser.habboGroupId,
          parser.status,
          parser.habboGroupName,
        ),
      );
    }
  }
  onUserUpdate(event) {
    let session = this.getSession();
    let parser = event.getParser();
    if (!(!session || !parser))
      for (let i = 0; i < parser.userUpdateCount; i++) {
        let userUpdateData = parser.getUserUpdateData(i);
        if (!userUpdateData) continue;
        let userDataByIndex = session.userDataManager.getUserDataByIndex(userUpdateData.id);
        if (userDataByIndex) {
          userDataByIndex._r4bf070f206f77c = userUpdateData._r4bf070f206f77c;
        }
      }
  }
  onUsers(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let hasShakingUser = false;
    let newUserData = [];
    for (let i = 0; i < parser.getUserCount(); i++) {
      let user = parser.getUser(i);
      if (user == null) continue;
      let userData = new UserData(user.roomIndex);
      userData.name = user.name;
      userData.custom = user.custom;
      userData.achievementScore = user.achievementScore;
      userData.badgesRank = user.badgesRank;
      userData.collectibles = user.collectibles;
      userData.figure = user.figure;
      userData.type = user.userType;
      userData.webID = user.webID;
      userData.groupID = user.groupID;
      userData.groupName = user.groupName;
      userData.groupStatus = user.groupStatus;
      userData._r4bf070f206f77c = user._r4bf070f206f77c;
      userData.sex = user.sex;
      userData.ownerId = user.ownerId;
      userData.ownerName = user.ownerName;
      userData.rarityLevel = user.rarityLevel;
      userData.hasSaddle = user.hasSaddle;
      userData.isRiding = user.isRiding;
      userData.canBreed = user.canBreed;
      userData.canHarvest = user.canHarvest;
      userData.canRevive = user.canRevive;
      userData.hasBreedingPermission = user.hasBreedingPermission;
      userData.petLevel = user.petLevel;
      userData.botSkills = user.botSkills ?? [];
      userData.isModerator = user.isModerator;
      if (user.userType === 4 && user.ownerId === -1 && user.name === "Macklebee") {
        hasShakingUser = true;
      }
      if (session.userDataManager.getUserData(user.roomIndex) == null) {
        newUserData.push(userData);
      }
      session.userDataManager.setUserData(userData);
    }
    if (hasShakingUser) {
      RoomShakingEffect.init(250, 5e3);
      RoomShakingEffect.turnVisualizationOn();
    }
    this.dispatch(new RoomSessionUserDataUpdateEvent(session, newUserData));
  }
  onBlockUserUpdate(blockUserUpdateMessageEvent) {
    let session = this.getSession();
    if (session == null) return;
    let userData = session.userDataManager.getUserData(blockUserUpdateMessageEvent.userId);
    if (userData != null) {
      session.userDataManager.markAsBlocked(
        userData.roomObjectId,
        blockUserUpdateMessageEvent.result === BlockUserUpdateMessageEvent.BLOCKED,
      );
    }
  }
  onUserRemove(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      session.userDataManager.removeUserDataByRoomIndex(parser.id);
    }
  }
  onUserBadges(messageEvent) {
    let session = this.getSession();
    if (session != null) {
      session.userDataManager.setUserSelectedBadges(messageEvent.userId, messageEvent.selectedBadges);
      this.dispatch(new RoomSessionUserBadgesEvent(session, messageEvent.userId, messageEvent.selectedBadges));
    }
  }
  onDoorbell(messageEvent) {
    if (messageEvent.userName == null || messageEvent.userName === "") return;
    let session = this.getSession();
    if (session != null) {
      this.dispatch(new RoomSessionDoorbellEvent(RoomSessionDoorbellEvent.DOORBELL, session, messageEvent.userName));
    }
  }
  onUserChange(messageEvent) {
    let session = this.getSession();
    if (session == null || messageEvent.id < 0) return;
    session.userDataManager.updateFigure(messageEvent.id, messageEvent.figure, messageEvent.sex, false, false);
    session.userDataManager.updateCustom(messageEvent.id, messageEvent.customInfo);
    session.userDataManager.updateAchievementScore(messageEvent.id, messageEvent.achievementScore);
    session.userDataManager.updateBadgesRank(messageEvent.id, messageEvent.badgesRank);
    let userDataByIndex = session.userDataManager.getUserDataByIndex(messageEvent.id);
    if (userDataByIndex != null) {
      userDataByIndex.collectibles = messageEvent.collectibles;
    }
    this.dispatch(
      new RoomSessionUserFigureUpdateEvent(
        session,
        messageEvent.id,
        messageEvent.figure,
        messageEvent.sex,
        messageEvent.customInfo ?? "",
        messageEvent.achievementScore,
        messageEvent.badgesRank,
      ),
    );
  }
  onUserNameChange(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      session.userDataManager.updateNameByIndex(parser.id, parser.newName);
    }
  }
  onUserObject(event) {
    let parser = event.getParser();
    let session = this.getSession();
    if (parser == null || parser.name === "" || session == null) return;
    let userData = session.userDataManager.getUserData(parser.id);
    if (userData != null && userData.name !== parser.name) {
      session.userDataManager.updateNameByIndex(userData.roomObjectId, parser.name);
    }
  }
  onPetInfo(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let petInfo = new PetInfo();
    petInfo.petId = parser.petId;
    petInfo.level = parser.level;
    petInfo.levelMax = parser.maxLevel;
    petInfo.experience = parser.experience;
    petInfo.experienceMax = parser.experienceRequiredToLevel;
    petInfo.energy = parser.energy;
    petInfo.energyMax = parser.maxEnergy;
    petInfo.nutrition = parser.nutrition;
    petInfo.nutritionMax = parser.maxNutrition;
    petInfo.ownerId = parser.ownerId;
    petInfo.ownerName = parser.ownerName;
    petInfo.respect = parser.respect;
    petInfo.age = parser.age;
    petInfo.breedId = parser.breedId;
    petInfo.hasFreeSaddle = parser.hasFreeSaddle;
    petInfo.isRiding = parser.isRiding;
    petInfo.canBreed = parser.canBreed;
    petInfo.canHarvest = parser.canHarvest;
    petInfo.rarityLevel = parser.rarityLevel;
    petInfo.canRevive = parser.canRevive;
    petInfo.skillTresholds = parser.skillTresholds;
    petInfo.accessRights = parser.accessRights;
    petInfo.maxWellBeingSeconds = parser.maxWellBeingSeconds;
    petInfo.remainingWellBeingSeconds = parser.remainingWellBeingSeconds;
    petInfo.remainingGrowingSeconds = parser.remainingGrowingSeconds;
    petInfo.hasBreedingPermission = parser.hasBreedingPermission;
    this.dispatch(new RoomSessionPetInfoUpdateEvent(session, petInfo));
  }
  onPetFigureUpdate(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let figureData = parser.figureData;
    if (figureData == null) return;
    let figureString = figureData.figureString;
    session.userDataManager.updateFigure(parser.roomIndex, figureString, "", parser.hasSaddle, parser.isRiding);
    this.dispatch(new RoomSessionPetFigureUpdateEvent(session, parser.petId, figureString));
  }
  onPetBreedingResult(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null && parser.resultData != null && parser.otherResultData != null) {
      this.dispatch(new RoomSessionPetBreedingResultEvent(session, parser.resultData, parser.otherResultData));
    }
  }
  onNestBreedingSuccess(nestBreedingSuccessEvent) {
    let parser = nestBreedingSuccessEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null && parser.pet1 != null && parser.pet2 != null) {
      this.dispatch(
        new RoomSessionConfirmPetBreedingEvent(
          session,
          parser.nestId,
          parser.pet1,
          parser.pet2,
          parser.rarityCategories,
          parser.resultPetType,
        ),
      );
    }
  }
  onBotError(botErrorEvent) {
    let parser = botErrorEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      this.dispatch(new RoomSessionConfirmPetBreedingResultEvent(session, parser.breedingNestStuffId, parser.result));
    }
  }
  onFriendRequest(newFriendRequestEvent) {
    let parser = newFriendRequestEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      this.dispatch(new RoomSessionNestBreedingSuccessEvent(session, parser.petId, parser.rarityCategory));
    }
  }
  onPetBreedingEvent(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      this.dispatch(new RoomSessionPetBreedingEvent(session, parser.state, parser.ownPetId, parser.otherPetId));
    }
  }
  onPetStatusUpdate(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (!(parser == null || session == null)) {
      session.userDataManager.updatePetBreedingStatus(
        parser.roomIndex,
        parser.canBreed,
        parser.canHarvest,
        parser.canRevive,
        parser.hasBreedingPermission,
      );
      this.dispatch(
        new RoomSessionPetStatusUpdateEvent(
          session,
          parser.petId,
          parser.canBreed,
          parser.canHarvest,
          parser.canRevive,
          parser.hasBreedingPermission,
        ),
      );
    }
  }
  onPetLevelUpdate(messageEvent) {
    let parser = messageEvent.getParser();
    let session = this.getSession();
    if (!(parser == null || session == null)) {
      session.userDataManager.updatePetLevel(parser.roomIndex, parser.level);
      this.dispatch(new RoomSessionPetLevelUpdateEvent(session, parser.petId, parser.level));
    }
  }
  handlePetPlacingError(event) {
    let parser = event.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      this.dispatch(
        new RoomSessionPetCommandsUpdateEvent(
          session,
          parser.petId,
          parser.allCommands ?? [],
          parser.enabledCommands ?? [],
        ),
      );
    }
  }
  _r7c0e070eb7f25e(event) {
    let parser = event.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let errorType = null;
    switch (parser.errorCode) {
      case 0:
        errorType = RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_HOTEL;
        break;
      case 1:
        errorType = RoomSessionErrorMessageEvent.PETS_FORBIDDEN_IN_FLAT;
        break;
      case 2:
        errorType = RoomSessionErrorMessageEvent.MAX_NUMBER_OF_PETS;
        break;
      case 3:
        errorType = RoomSessionErrorMessageEvent.NO_FREE_TILES_FOR_PET;
        break;
      case 4:
        errorType = RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_PET;
        break;
      case 5:
        errorType = RoomSessionErrorMessageEvent.MAX_NUMBER_OF_OWN_PETS;
        break;
    }
    if (errorType != null) {
      this.dispatch(new RoomSessionErrorMessageEvent(errorType, session));
    }
  }
  onRoomUserNewFriendRequest(event) {
    let parser = event.getParser();
    let session = this.getSession();
    if (parser == null || session == null) return;
    let errorType = null;
    switch (parser.errorCode) {
      case 0:
        errorType = RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_HOTEL;
        break;
      case 1:
        errorType = RoomSessionErrorMessageEvent.BOTS_FORBIDDEN_IN_FLAT;
        break;
      case 2:
        errorType = RoomSessionErrorMessageEvent.BOT_LIMIT_REACHED;
        break;
      case 3:
        errorType = RoomSessionErrorMessageEvent.SELECTED_TILE_NOT_FREE_FOR_BOT;
        break;
      case 4:
        errorType = RoomSessionErrorMessageEvent.BOT_NAME_NOT_ACCEPTED;
        break;
    }
    if (errorType != null) {
      this.dispatch(new RoomSessionErrorMessageEvent(errorType, session));
    }
  }
  _r641883411516b0(event) {
    let parser = event.getParser();
    let session = this.getSession();
    let req = parser?.req;
    if (session != null && req != null) {
      this.dispatch(new RoomSessionFriendRequestEvent(session, req.requestId, req.requestId, req.requesterName));
    }
  }
  onDance(danceMessageEvent) {
    let parser = danceMessageEvent.getParser();
    let session = this.getSession();
    if (parser != null && session != null) {
      this.dispatch(new RoomSessionDanceEvent(session, parser.userId, parser.danceStyle));
    }
  }
};
