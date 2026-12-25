var UserUpdateMessageParser = class {
  static {
    __name(this, "UserUpdateMessageParser");
  }
  _users = [];
  get userUpdateCount() {
    return this._users.length;
  }
  flush() {
    this._users = [];
    return true;
  }
  getUserUpdateData(index) {
    return index < 0 || index >= this.userUpdateCount ? null : (this._users[index] ?? null);
  }
  parse(wrapper) {
    if (!wrapper) return false;
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let id = wrapper.readInteger();
      let x = wrapper.readInteger();
      let y = wrapper.readInteger();
      let worldZ = Number(wrapper.readString());
      let localZ = 0;
      let headDirectionRaw = wrapper.readInteger();
      let directionRaw = wrapper.readInteger();
      let jumpingPower = wrapper.readInteger();
      let statusString = wrapper.readString();
      let groupRank = wrapper.readInteger();
      let canStandUp = false;
      let headDirection = (headDirectionRaw % 8) * 45;
      let direction = (directionRaw % 8) * 45;
      let actions = [];
      let targetX = 0;
      let targetY = 0;
      let targetZ = 0;
      let isMoving = false;
      let skipPositionUpdate = false;
      for (let statusEntry of statusString.split("/")) {
        let statusParts = statusEntry.split(" ");
        let actionName = String(statusParts[0] ?? "");
        let actionValue = "";
        if (actionName !== "") {
          if (actionName === "wf") {
            skipPositionUpdate = true;
          }
          if (statusParts.length >= 2)
            switch (((actionValue = String(statusParts[1] ?? "")), actionName)) {
              case "mv": {
                let coordinates = actionValue.split(",");
                if (coordinates.length >= 3) {
                  targetX = Number.parseInt(coordinates[0] ?? "0", 10);
                  targetY = Number.parseInt(coordinates[1] ?? "0", 10);
                  targetZ = Number(coordinates[2] ?? "0");
                  isMoving = true;
                }
                break;
              }
              case "sit":
                localZ = Number(actionValue);
                if (statusParts.length >= 3) {
                  canStandUp = statusParts[2] === "1";
                }
                break;
              case "lay":
                localZ = Math.abs(Number(actionValue));
                break;
            }
          actions.push(new AvatarActionMessageData(actionName, actionValue));
        }
      }
      this._users.push(
        new UserUpdateMessageData(
          id,
          x,
          y,
          worldZ,
          localZ,
          direction,
          headDirection,
          targetX,
          targetY,
          targetZ,
          isMoving,
          canStandUp,
          actions,
          skipPositionUpdate,
          jumpingPower,
          groupRank,
        ),
      );
    }
    return true;
  }
};
