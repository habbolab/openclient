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
      let b = location.split(" ");
      if (b.length >= 3) {
        let _ = String(b[0]);
        let localPart = String(b[1]);
        let p = String(b[2]);
        if (_.length > 3 && localPart.length > 2) {
          _ = _.substring(3);
          localPart = localPart.substring(2);
          let wallCoords = _.split(",");
          if (wallCoords.length >= 2) {
            let localCoords = localPart.split(",");
            if (localCoords.length >= 2) {
              itemData.wallX = Number.parseInt(wallCoords[0] ?? "0", 10);
              itemData.wallY = Number.parseInt(wallCoords[1] ?? "0", 10);
              itemData.localX = Number.parseInt(localCoords[0] ?? "0", 10);
              itemData.localY = Number.parseInt(localCoords[1] ?? "0", 10);
              itemData.dir = p;
              itemData.data = data;
              itemData.state = state;
            }
          }
        }
      }
    } else {
      itemData = new ItemMessageData(id, type, true);
      let b = location.split(" ");
      if (b.length >= 2) {
        let _ = String(b[0]);
        _ = _ === "rightwall" || _ === "frontwall" ? "r" : "l";
        let p = String(b[1]).split(",");
        if (p.length >= 3) {
          itemData.y = Number.parseFloat(p[0] ?? "0");
          itemData.z = Number.parseFloat(p[1] ?? "0");
          itemData.dir = _;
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
