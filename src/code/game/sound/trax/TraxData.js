var TraxData = class {
  static {
    __name(this, "TraxData");
  }
  _channels = [];
  _metaData = new HabboMap();
  constructor(data) {
    let parts = data.split(":");
    let lastPart = String(parts[parts.length - 1] ?? "");
    let channelParts;
    if (lastPart.indexOf("meta") !== -1) {
      let metaEntries = lastPart.split(";");
      for (let metaEntry of metaEntries) {
        let [metaKey = "", metaValue = ""] = String(metaEntry).split(",");
        this._metaData.add(metaKey, metaValue);
      }
      channelParts = parts.slice(0, parts.length - 1);
    } else channelParts = parts;
    for (let i = 0; i < channelParts.length / 2; i++) {
      let channelIdText = channelParts[i * 2]?.toString() ?? "";
      if (channelIdText.length === 0) continue;
      let channelId = Number.parseInt(channelIdText, 10);
      let itemStrings = (channelParts[i * 2 + 1]?.toString() ?? "").split(";");
      let traxChannel = new TraxChannel(channelId);
      for (let itemString of itemStrings) {
        let itemParts = itemString.toString().split(",");
        if (itemParts.length !== 2) return;
        let sampleId = Number.parseInt(itemParts[0] ?? "0", 10);
        let itemLength = Number.parseInt(itemParts[1] ?? "0", 10);
        traxChannel.addChannelItem(new TraxChannelItem(sampleId, itemLength));
      }
      this._channels.push(traxChannel);
    }
  }
  get channels() {
    return this._channels;
  }
  getSampleIds() {
    let sampleIds = [];
    for (let channel of this._channels)
      for (let i = 0; i < channel.itemCount; i++) {
        let item = channel.getItem(i);
        if (item != null && !sampleIds.includes(item.id)) {
          sampleIds.push(item.id);
        }
      }
    return sampleIds;
  }
  get hasMetaData() {
    return this._metaData.getValue("meta") != null;
  }
  get metaCutMode() {
    return this._metaData.getValue("c") === "1";
  }
  get metaTempo() {
    return Number(this._metaData.getValue("t") ?? 0);
  }
};
