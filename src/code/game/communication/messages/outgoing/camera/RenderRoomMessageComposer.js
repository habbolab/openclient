var RenderRoomMessageComposer = class RenderRoomMessageComposer {
  static {
    __name(this, "RenderRoomMessageComposer");
  }
  _planesData;
  _spritesData;
  _modifiersData;
  _filtersData = "[]";
  _roomId;
  _zoomLevel = 1;
  _topSecurityLevel;
  _renderTimestamp;
  _data = [];
  constructor(planes, spritesData, modifiersData, roomId, topSecurityLevel) {
    this._planesData = this.getRoomPlanesDataArray(planes);
    this._spritesData = spritesData;
    this._modifiersData = modifiersData;
    this._roomId = roomId | 0;
    this._topSecurityLevel = topSecurityLevel | 0;
    this._renderTimestamp = Date.now();
  }
  addEffectData(filtersData) {
    this._filtersData = filtersData;
  }
  setZoom(zoomLevel) {
    this._zoomLevel = zoomLevel | 0;
  }
  compressData() {
    let planesJson = JSON.stringify(this._planesData, (key, value) => {
      if (!(key === "masks" && Array.isArray(value) && value.length === 0)) return value;
    });
    let message =
      RenderRoomMessageComposer.planesString() +
      planesJson +
      RenderRoomMessageComposer.spritesString() +
      this._spritesData +
      RenderRoomMessageComposer.modifiersString() +
      this._modifiersData +
      RenderRoomMessageComposer.filtersString() +
      this._filtersData +
      RenderRoomMessageComposer.roomIdString() +
      this._roomId;
    if (this._zoomLevel !== 1) {
      message += RenderRoomMessageComposer.zoomString() + this._zoomLevel;
    }
    let timestampRemainder = this._renderTimestamp % 100;
    this._renderTimestamp -= timestampRemainder;
    let securityValue = ((this._renderTimestamp / 100) % 23) + this._topSecurityLevel;
    message += RenderRoomMessageComposer.statusString() + securityValue;
    let checksumSeed = message.length;
    checksumSeed = (checksumSeed + (this._renderTimestamp / 100) * 17) % 1493;
    let messageBytes = CryptoTools.stringToByteArray(message);
    let checksum = CryptoTools.fletcher100(messageBytes, checksumSeed, this._roomId);
    message += RenderRoomMessageComposer.timestampString() + (this._renderTimestamp + checksum);
    message += RenderRoomMessageComposer.checksumString() + (timestampRemainder + 13) * (checksumSeed + 29);
    message += RenderRoomMessageComposer.jsonEndString();
    this._data = [RenderRoomMessageComposer.deflate(message)];
  }
  isSendable() {
    if (this._data.length === 0) {
      this.compressData();
    }
    return true;
  }
  getMessageArray() {
    if (this._data.length === 0)
      throw new Exception("Render room message sending attempt before packData() is called.");
    return this._data;
  }
  dispose() {
    this._data = [];
  }
  static planesString() {
    return StringUtil.makeMagicString(
      142,
      178,
      155,
      183,
      194,
      196,
      168,
      157,
      195,
      152,
      143,
      163,
      197,
      154,
      200,
      148,
      158,
      148,
      200,
    );
  }
  static spritesString() {
    return StringUtil.makeMagicString(
      113,
      119,
      172,
      167,
      152,
      139,
      154,
      118,
      141,
      140,
      125,
      169,
      152,
      119,
      168,
      165,
      129,
      146,
    );
  }
  static modifiersString() {
    return StringUtil.makeMagicString(
      129,
      188,
      141,
      133,
      186,
      137,
      164,
      132,
      160,
      132,
      185,
      134,
      168,
      183,
      162,
      149,
      181,
      135,
    );
  }
  static filtersString() {
    return StringUtil.makeMagicString(
      131,
      190,
      163,
      186,
      162,
      159,
      146,
      177,
      172,
      172,
      132,
      136,
      170,
      186,
      164,
      151,
      164,
    );
  }
  static roomIdString() {
    return StringUtil.makeMagicString(122, 181, 177, 127, 144, 130, 147, 129, 125, 157, 126, 145, 142, 145, 170);
  }
  static zoomString() {
    return StringUtil.makeMagicString(
      126,
      132,
      128,
      180,
      166,
      134,
      158,
      167,
      151,
      148,
      133,
      132,
      181,
      159,
      146,
      158,
      159,
    );
  }
  static statusString() {
    return StringUtil.makeMagicString(
      118,
      124,
      120,
      172,
      157,
      164,
      171,
      145,
      167,
      143,
      139,
      173,
      154,
      159,
      141,
      134,
      170,
    );
  }
  static timestampString() {
    return StringUtil.makeMagicString(
      137,
      178,
      196,
      192,
      164,
      143,
      165,
      144,
      193,
      158,
      164,
      155,
      143,
      144,
      163,
      191,
      160,
      153,
      149,
      173,
      169,
      173,
      195,
    );
  }
  static checksumString() {
    return StringUtil.makeMagicString(
      120,
      179,
      124,
      161,
      132,
      139,
      150,
      176,
      139,
      145,
      157,
      141,
      169,
      127,
      152,
      175,
      153,
      140,
      156,
      143,
    );
  }
  static jsonEndString() {
    return StringUtil.makeMagicString(136, 148, 159, 145, 168);
  }
  getRoomPlanesDataArray(planes) {
    let planesData = [];
    for (let plane of planes) {
      let jsonPlaneDrawingData = new JsonPlaneDrawingData();
      jsonPlaneDrawingData.z = plane.z;
      let cornerPoints = plane.cornerPoints;
      jsonPlaneDrawingData.addCornerPoint(cornerPoints[0].x, cornerPoints[0].y);
      jsonPlaneDrawingData.addCornerPoint(cornerPoints[1].x, cornerPoints[1].y);
      jsonPlaneDrawingData.addCornerPoint(cornerPoints[2].x, cornerPoints[2].y);
      jsonPlaneDrawingData.addCornerPoint(cornerPoints[3].x, cornerPoints[3].y);
      jsonPlaneDrawingData.color = plane.color;
      let maskAssetNames = plane.maskAssetNames;
      let maskAssetLocations = plane.maskAssetLocations;
      let maskAssetFlipHs = plane.maskAssetFlipHs;
      let maskAssetFlipVs = plane.maskAssetFlipVs;
      for (let i = 0; i < maskAssetNames.length; i++)
        jsonPlaneDrawingData.addMask(
          new JsonMaskDrawingData(
            maskAssetNames[i],
            new JsonPoint(maskAssetLocations[i].x, maskAssetLocations[i].y),
            maskAssetFlipHs[i],
            maskAssetFlipVs[i],
          ),
        );
      jsonPlaneDrawingData.setBottomAligned(plane.isBottomAligned());
      let assetNameColumns = plane.assetNameColumns;
      if (assetNameColumns.length !== 0)
        for (let assetNameColumn of assetNameColumns) {
          let jsonTextureColumnData = new JsonTextureColumnData();
          for (let assetName of assetNameColumn) jsonTextureColumnData.addAssetName(assetName);
          jsonPlaneDrawingData.addTexCol(jsonTextureColumnData);
        }
      planesData.push(jsonPlaneDrawingData);
    }
    return planesData;
  }
  static deflate(data) {
    let byteArray = new ByteArray();
    byteArray.writeUTFBytes(data);
    let compressed = pngPakoDeflate(byteArray.toUint8Array());
    return ByteArray.fromBytesCopy(compressed);
  }
};
