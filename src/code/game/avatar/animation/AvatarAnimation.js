var AvatarAnimation = class AvatarAnimation {
  static {
    __name(this, "AvatarAnimation");
  }
  static EMPTY_ARRAY = [];
  _id;
  _description;
  _frames = [];
  _frameDirectionData = [];
  _overrideFrameDirectionMap = null;
  _hasFrameDirectionData = false;
  _spriteData = null;
  _effectLayerOffsetY = 0;
  _avatarSpriteDataContainer = null;
  _spriteDataContainers = [];
  _avatarData = null;
  _directionData = null;
  _overriddenActions = [];
  _overrideFrames = [];
  _overrideFrameDirections = null;
  _overrideFrameMap = null;
  _resetOnToggle;
  constructor(avatarStructure, xml) {
    this._id = getXmlAttribute(xml, "name");
    this._description = getXmlAttribute(xml, "desc", this._id);
    this._resetOnToggle = getXmlBooleanAttribute(xml, "resetOnToggle");
    for (let spriteXml of getXmlChildren(xml, "sprite")) {
      let spriteDataContainer = new SpriteDataContainer(this, spriteXml);
      this._spriteDataContainers.push(spriteDataContainer);
      if (spriteDataContainer.id === "avatar") {
        this._avatarSpriteDataContainer = spriteDataContainer;
      }
    }
    let avatarXml = getXmlChildren(xml, "avatar")[0];
    if (avatarXml != null) {
      this._avatarData = new AvatarDataContainer(avatarXml);
    }
    let directionXml = getXmlChildren(xml, "direction")[0];
    if (directionXml != null) {
      this._directionData = new DirectionDataContainer(directionXml);
    }
    for (let removeXml of getXmlChildren(xml, "remove")) this._overriddenActions.push(getXmlAttribute(removeXml, "id"));
    for (let addXml of getXmlChildren(xml, "add")) this._overrideFrames.push(new AddDataContainer(addXml));
    for (let overrideXml of getXmlChildren(xml, "override")) {
      this._overrideFrameDirectionMap ??= new HabboMap();
      this._overrideFrameMap ??= new HabboMap();
      this._overrideFrameDirections ??= new HabboMap();
      let xmlAttribute = getXmlAttribute(overrideXml, "name");
      let overriddenAction = getXmlAttribute(overrideXml, "override");
      let frames = [];
      let frameDirections = [];
      this._overrideFrameDirections.add(overriddenAction, xmlAttribute);
      this.parseFrames(frames, frameDirections, getXmlChildren(overrideXml, "frame"), avatarStructure);
      this._overrideFrameMap.add(xmlAttribute, frames);
      this._overrideFrameDirectionMap.add(xmlAttribute, frameDirections);
    }
    this.parseFrames(this._frames, this._frameDirectionData, getXmlChildren(xml, "frame"), avatarStructure);
  }
  parseFrames(frames, frameDirections, frameXmls, avatarStructure) {
    for (let frameXml of frameXmls) {
      let directionXml = getXmlChildren(frameXml, "direction")[0];
      let directionData = directionXml == null ? null : new DirectionDataContainer(directionXml);
      if (directionData != null) {
        this._hasFrameDirectionData = true;
      }
      let repeats = getXmlIntAttribute(frameXml, "repeats", 1);
      if (repeats < 1) {
        repeats = 1;
      }
      for (let i = 0; i < repeats; i++) {
        let layers = [];
        for (let bodyPartXml of getXmlChildren(frameXml, "bodypart")) {
          let actionDefinition = avatarStructure.getActionDefinition(getXmlAttribute(bodyPartXml, "action"));
          layers.push(new AnimationLayerData(bodyPartXml, AnimationLayerData.TYPE_BODYPART, actionDefinition));
        }
        for (let fxXml of getXmlChildren(frameXml, "fx")) {
          let actionDefinition = avatarStructure.getActionDefinition(getXmlAttribute(fxXml, "action"));
          layers.push(new AnimationLayerData(fxXml, AnimationLayerData.TYPE_FX, actionDefinition));
        }
        frames.push(layers);
        frameDirections.push(directionData);
      }
    }
  }
  frameCount(action = null) {
    return action == null || action === ""
      ? this._frames.length
      : (this._overrideFrameMap?.getValue(action)?.length ?? 0);
  }
  hasOverriddenActions() {
    return (this._overrideFrameDirections?.length ?? 0) > 0;
  }
  overriddenActionNames() {
    return this._overrideFrameDirections?.getKeys() ?? null;
  }
  overridingAction(action) {
    return this._overrideFrameDirections?.getValue(action) ?? null;
  }
  getFrame(frameIndex, action = null) {
    let layers = [];
    if (action == null || action === "") {
      if (this._frames.length > 0) {
        layers = this._frames[frameIndex % this._frames.length];
      }
    } else {
      let value = this._overrideFrameMap?.getValue(action);
      if (value != null && value.length > 0) {
        layers = value[frameIndex % value.length];
      }
    }
    return layers;
  }
  getAnimatedBodyPartIds(frameIndex, action = null) {
    let ids = [];
    for (let layer of this.getFrame(frameIndex, action))
      if (layer.type === AnimationLayerData.TYPE_BODYPART) ids.push(layer.id);
      else if (layer.type === AnimationLayerData.TYPE_FX)
        for (let addData of this._overrideFrames)
          if (addData.id === layer.id) {
            ids.push(addData.align);
          }
    return ids;
  }
  getLayerData(frameIndex, layerId, action = null) {
    for (let layer of this.getFrame(frameIndex, action)) {
      if (layer.id === layerId) return layer;
      if (layer.type === AnimationLayerData.TYPE_FX) {
        for (let addData of this._overrideFrames)
          if (addData.align === layerId && addData.id === layer.id) return layer;
      }
    }
    return null;
  }
  getDirectionOffset(direction, action = null) {
    direction |= 0;
    let directions = this._frameDirectionData;
    if (action && this._overrideFrameDirectionMap != null) {
      directions = this._overrideFrameDirectionMap.getValue(action);
    }
    if (directions != null && directions.length > 0) {
      let index = ((direction % directions.length) + directions.length) % directions.length;
      let directionData = directions[index];
      if (directionData != null) return directionData.offset;
    }
    return this._directionData?.offset ?? 0;
  }
  hasAvatarData() {
    return this._avatarData != null;
  }
  hasDirectionData() {
    return this._directionData != null || this._hasFrameDirectionData;
  }
  hasAddData() {
    return this._overrideFrames.length > 0;
  }
  getAddData(id) {
    for (let addData of this._overrideFrames) if (addData.id === id) return addData;
    return null;
  }
  get id() {
    return this._id;
  }
  getFaceOffsetY(action, direction, cannotStandUp) {
    if (this._spriteData == null) {
      this._spriteData = new Map();
      this._spriteData.set(
        "",
        AvatarAnimation.getAverageLayerOffsetY(this._frames, AnimationLayerData.TYPE_BODYPART, AvatarBodyPartType.HEAD),
      );
      for (let action of this._overrideFrameMap?.getKeys() ?? []) {
        let value = this._overrideFrameMap.getValue(action);
        this._spriteData.set(
          action,
          AvatarAnimation.getAverageLayerOffsetY(value, AnimationLayerData.TYPE_BODYPART, AvatarBodyPartType.HEAD),
        );
      }
      if (this._avatarSpriteDataContainer != null) {
        this._effectLayerOffsetY = AvatarAnimation.getAverageLayerOffsetY(
          this._frames,
          AnimationLayerData.TYPE_FX,
          this._avatarSpriteDataContainer.id,
        );
      }
    }
    let faceOffset =
      action?.actionType === AvatarAction.EFFECT ? (this._spriteData.get(action.overridingAction || "") ?? 0) : 0;
    if (cannotStandUp && this._avatarSpriteDataContainer != null) {
      faceOffset += this._effectLayerOffsetY + this._avatarSpriteDataContainer.getDirectionOffsetY(direction);
    }
    return faceOffset;
  }
  static getAverageLayerOffsetY(frames, layerType, layerId) {
    let totalDy = 0;
    for (let layers of frames)
      totalDy += layers.find((layer) => layer.type === layerType && layer.id === layerId)?.dy ?? 0;
    return frames.length === 0 ? 0 : totalDy / frames.length;
  }
  get spriteData() {
    return this._spriteDataContainers;
  }
  get avatarData() {
    return this._avatarData;
  }
  get directionData() {
    return this._directionData;
  }
  get removeData() {
    return this._overriddenActions.length > 0 ? this._overriddenActions : AvatarAnimation.EMPTY_ARRAY;
  }
  get addData() {
    return this._overrideFrames.length > 0 ? this._overrideFrames : AvatarAnimation.EMPTY_ARRAY;
  }
  get resetOnToggle() {
    return this._resetOnToggle;
  }
  toString() {
    return this._description;
  }
};
