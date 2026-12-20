var ItemDataParser = class {
  static {
    __name(this, "ItemDataParser");
  }
  static parseItemData(wrapper) {
    let id = Number.parseInt(wrapper.readString(), 10);
    let type = wrapper.readInteger();
    let location = wrapper.readString();
    let data = wrapper.readString();
    let secondsToExpiration = wrapper.readInteger();
    let usagePolicy = wrapper.readInteger();
    let ownerId = wrapper.readInteger();
    let state = 0;
    if (!Number.isNaN(Number.parseFloat(data))) {
      state = Number.parseInt(data, 10);
    }
    let itemData;
    if (location.indexOf(":") === 0) {
      itemData = new ItemMessageData(id, type, false);
      let locationParts = location.split(" ");
      if (locationParts.length >= 3) {
        let wallPart = String(locationParts[0]);
        let localPart = String(locationParts[1]);
        let direction = String(locationParts[2]);
        if (wallPart.length > 3 && localPart.length > 2) {
          wallPart = wallPart.substring(3);
          localPart = localPart.substring(2);
          let wallCoords = wallPart.split(",");
          if (wallCoords.length >= 2) {
            let localCoords = localPart.split(",");
            if (localCoords.length >= 2) {
              itemData.wallX = Number.parseInt(wallCoords[0] ?? "0", 10);
              itemData.wallY = Number.parseInt(wallCoords[1] ?? "0", 10);
              itemData.localX = Number.parseInt(localCoords[0] ?? "0", 10);
              itemData.localY = Number.parseInt(localCoords[1] ?? "0", 10);
              itemData.dir = direction;
              itemData.data = data;
              itemData.state = state;
            }
          }
        }
      }
    } else {
      itemData = new ItemMessageData(id, type, true);
      let locationParts = location.split(" ");
      if (locationParts.length >= 2) {
        let wallDirection = String(locationParts[0]);
        wallDirection = wallDirection === "rightwall" || wallDirection === "frontwall" ? "r" : "l";
        let positionParts = String(locationParts[1]).split(",");
        if (positionParts.length >= 3) {
          itemData.y = Number.parseFloat(positionParts[0] ?? "0");
          itemData.z = Number.parseFloat(positionParts[1] ?? "0");
          itemData.dir = wallDirection;
          itemData.data = data;
          itemData.state = state;
        }
      }
    }
    itemData.usagePolicy = usagePolicy;
    itemData.ownerId = ownerId;
    itemData.secondsToExpiration = secondsToExpiration;
    return itemData;
  }
};
