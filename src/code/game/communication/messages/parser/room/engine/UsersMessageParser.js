var UsersMessageParser = class {
  static {
    __name(this, "UsersMessageParser");
  }
  _users = [];
  flush() {
    this._users = [];
    return true;
  }
  getUserCount() {
    return this._users.length;
  }
  getUser(index) {
    if (index < 0 || index >= this.getUserCount()) return null;
    let user = this._users[index] ?? null;
    if (user) {
      user.setReadOnly();
    }
    return user;
  }
  parse(wrapper) {
    this._users = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let webId = wrapper.readInteger();
      let name = wrapper.readString();
      let custom = wrapper.readString();
      let figure = wrapper.readString();
      let roomIndex = wrapper.readInteger();
      let x = wrapper.readInteger();
      let y = wrapper.readInteger();
      let zValue = wrapper.readString();
      let direction = wrapper.readInteger();
      let userType = wrapper.readInteger();
      let userMessageData = new UserMessageData(roomIndex);
      userMessageData.dir = direction;
      userMessageData.name = name;
      userMessageData.custom = custom;
      userMessageData.x = x;
      userMessageData.y = y;
      userMessageData.z = Number(zValue);
      this._users.push(userMessageData);
      if (userType === 1) {
        userMessageData.webID = webId;
        userMessageData.userType = RoomObjectTypeEnum.OBJECT_TYPE_USER;
        userMessageData.sex = this.resolveSex(wrapper.readString());
        userMessageData.groupID = `${wrapper.readInteger()}`;
        userMessageData.groupStatus = wrapper.readInteger();
        userMessageData.groupName = wrapper.readString();
        let swimFigure = wrapper.readString();
        if (swimFigure !== "") {
          figure = this.convertSwimFigure(swimFigure, figure, userMessageData.sex);
        }
        userMessageData.figure = figure;
        userMessageData.achievementScore = wrapper.readInteger();
        userMessageData.isModerator = wrapper.readBoolean();
        wrapper.readString();
        userMessageData.collectibles = parseWornCollectibles(wrapper);
        userMessageData.badgesRank = wrapper.readInteger();
        userMessageData._r4bf070f206f77c = wrapper.readInteger();
      } else if (userType === 2) {
        userMessageData.userType = RoomObjectTypeEnum.OBJECT_TYPE_PET;
        userMessageData.figure = figure;
        userMessageData.webID = webId;
        userMessageData.subType = wrapper.readInteger().toString();
        userMessageData.ownerId = wrapper.readInteger();
        userMessageData.ownerName = wrapper.readString();
        userMessageData.rarityLevel = wrapper.readInteger();
        userMessageData.hasSaddle = wrapper.readBoolean();
        userMessageData.isRiding = wrapper.readBoolean();
        userMessageData.canBreed = wrapper.readBoolean();
        userMessageData.canHarvest = wrapper.readBoolean();
        userMessageData.canRevive = wrapper.readBoolean();
        userMessageData.hasBreedingPermission = wrapper.readBoolean();
        userMessageData.petLevel = wrapper.readInteger();
        userMessageData.petPosture = wrapper.readString();
      } else if (userType === 3) {
        userMessageData.userType = RoomObjectTypeEnum.OBJECT_TYPE_BOT;
        userMessageData.webID = webId;
        userMessageData.figure = figure.indexOf("/") === -1 ? figure : "hr-100-.hd-180-1.ch-876-66.lg-270-94.sh-300-64";
        userMessageData.sex = UserMessageData.SEX_MALE;
      } else if (userType === 4) {
        userMessageData.userType = RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT;
        userMessageData.webID = webId;
        userMessageData.sex = this.resolveSex(wrapper.readString());
        userMessageData.figure = figure;
        userMessageData.ownerId = wrapper.readInteger();
        userMessageData.ownerName = wrapper.readString();
        let skillCount = wrapper.readInteger();
        if (skillCount > 0) {
          let skills = [];
          for (let j = 0; j < skillCount; j++) skills.push(wrapper.readShort());
          userMessageData.botSkills = skills;
        }
      }
    }
    return true;
  }
  resolveSex(sexString) {
    return sexString.substring(0, 1).toLowerCase() === "f" ? UserMessageData.SEX_FEMALE : UserMessageData.SEX_MALE;
  }
  convertSwimFigure(swimFigure, figure, sex) {
    let figureParts = figure.split(".");
    let skinColorId = 1;
    let swimColorId = 1;
    let swimSetId = 1;
    let colorBase = 1e4;
    for (let part of figureParts) {
      let partFields = part.split("-");
      if (partFields.length > 2 && partFields[0] === "hd") {
        skinColorId = Number.parseInt(partFields[2] ?? "1", 10);
      }
    }
    let swimColors = [
      "238,238,238",
      "250,56,49",
      "253,146,160",
      "42,199,210",
      "53,51,44",
      "239,255,146",
      "198,255,152",
      "255,146,90",
      "157,89,126",
      "182,243,255",
      "109,255,51",
      "51,120,201",
      "255,182,49",
      "223,161,233",
      "249,251,50",
      "202,175,143",
      "197,198,197",
      "71,98,61",
      "138,131,97",
      "255,140,51",
      "84,198,39",
      "30,108,153",
      "152,79,136",
      "119,200,255",
      "255,192,142",
      "60,75,135",
      "124,44,71",
      "215,255,227",
      "143,63,28",
      "255,99,147",
      "31,155,121",
      "253,255,51",
    ];
    let swimParts = swimFigure.split("=");
    if (swimParts.length > 1) {
      let swimColor = String(swimParts[1]).split("/")[1] ?? "";
      swimSetId = sex === "F" ? 10010 : 10011;
      let index = swimColors.indexOf(swimColor);
      swimColorId = colorBase + index + 1;
    }
    let swimSuffix = `.bds-10001-${skinColorId}.ss-${swimSetId}-${swimColorId}`;
    return figure + swimSuffix;
  }
  static convertOldPetFigure(oldFigure) {
    let petColors = [
      "FF7B3A",
      "FF9763",
      "FFCDB3",
      "F59500",
      "FBBD5C",
      "FEE4B2",
      "EDD400",
      "F5E759",
      "FBF8B1",
      "84A95F",
      "B0C993",
      "DBEFC7",
      "65B197",
      "91C7B5",
      "C5EDDE",
      "7F89B2",
      "98A1C5",
      "CAD2EC",
      "A47FB8",
      "C09ED5",
      "DBC7E9",
      "BD7E9D",
      "DA9DBD",
      "ECC6DB",
      "DD7B7D",
      "F08B90",
      "F9BABF",
      "ABABAB",
      "D4D4D4",
      "FFFFFF",
      "D98961",
      "DFA281",
      "F1D2C2",
      "D5B35F",
      "DAC480",
      "FCFAD3",
      "EAA7AF",
      "86BC40",
      "E8CE25",
      "8E8839",
      "888F67",
      "5E9414",
      "84CE84",
      "96E75A",
      "88E70D",
      "B99105",
      "C8D71D",
      "838851",
      "C08337",
      "83A785",
      "E6AF26",
      "ECFF99",
      "94FFF9",
      "ABC8E5",
      "F2E5CC",
      "D2FF00",
    ];
    let figureParts = oldFigure.split(" ");
    if (figureParts.length < 3) return "";
    let petTypeIndex = Number.parseInt(figureParts[0] ?? "0", 10);
    let shapeIndex = Number.parseInt(figureParts[1] ?? "0", 10) + 1;
    let colorHex = String(figureParts[2] ?? "");
    colorHex = colorHex.substring(colorHex.length - 6);
    let partId = petTypeIndex <= 1 ? 25 * petTypeIndex + shapeIndex : 64;
    let colorId = petColors.indexOf(colorHex.toUpperCase()) + 1;
    return `phd-${partId}-${colorId}.pbd-${partId}-${colorId}.ptl-${partId}-${colorId}`;
  }
};
