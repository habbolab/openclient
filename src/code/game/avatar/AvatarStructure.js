var AvatarStructure = class extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarStructure");
  }
  _renderManager;
  _geometry = null;
  _actionManager = null;
  _figureData;
  _partSetsData;
  _animationData;
  _animationManager;
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  _mandatorySetTypeIds = new Map();
  constructor(renderManager) {
    super();
    this._renderManager = renderManager;
    this._figureData = new FigureSetData();
    this._partSetsData = new PartSetsData();
    this._animationData = new AnimationData();
    this._animationManager = new AnimationManager();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._renderManager = null;
      this._geometry = null;
      this._actionManager = null;
      this._defaultAction = null;
      this._defaultLayActionDefinition = null;
      this._mandatorySetTypeIds.clear();
    }
  }
  init() {
    this._mandatorySetTypeIds = new Map();
  }
  initGeometry(geometryXml) {
    if (geometryXml != null) {
      this._geometry = new AvatarModelGeometry(geometryXml);
    }
  }
  initActions(assetLibraryCollection, actionsXml) {
    if (actionsXml != null) {
      this._actionManager = new AvatarActionManager(assetLibraryCollection, actionsXml);
      this._defaultAction = this._actionManager.getDefaultAction();
      this._defaultLayActionDefinition = this._actionManager.getDefaultLayAction();
    }
  }
  updateActions(actionsXml) {
    this._actionManager?.updateActions(actionsXml);
    this._defaultAction = this._actionManager?.getDefaultAction() ?? null;
    this._defaultLayActionDefinition = this._actionManager?.getDefaultLayAction() ?? null;
  }
  initPartSets(partSetsXml) {
    return partSetsXml == null
      ? false
      : this._partSetsData.parse(partSetsXml)
        ? ((this._partSetsData.getPartDefinition("ri").appendToFigure = true),
          (this._partSetsData.getPartDefinition("li").appendToFigure = true),
          true)
        : false;
  }
  initAnimation(animationXml) {
    return animationXml == null ? false : this._animationData.parse(animationXml);
  }
  initFigureData(figureDataXml) {
    return figureDataXml == null ? false : this._figureData.parse(figureDataXml);
  }
  injectFigureData(figureDataXml) {
    this._figureData.injectXML(figureDataXml);
  }
  registerAnimations(assetLibraryCollection, prefix = "fx", count = 200) {
    for (let i = 0; i < count; i++) {
      let assetName = `${prefix}${i}`;
      if (!assetLibraryCollection.hasAsset(assetName)) continue;
      let content = assetLibraryCollection.getAssetByName(assetName)?.content;
      if (content != null) {
        this._animationManager.registerAnimation(this, content);
      }
    }
  }
  registerAnimation(animationXml) {
    this._animationManager.registerAnimation(this, animationXml);
  }
  getPartColor(avatarFigureContainer, partType, colorIndex = 0) {
    let partColorIds = avatarFigureContainer.getPartColorIds(partType);
    if (partColorIds == null || partColorIds.length < colorIndex) return null;
    let setType = this._figureData.getSetType(partType);
    if (setType == null) return null;
    let palette = this._figureData.getPalette(setType.paletteID);
    return palette == null ? null : palette.getColor(partColorIds[colorIndex]);
  }
  getBodyPartData(animationId, frame, spriteId) {
    return this._animationManager.getLayerData(animationId, frame, spriteId);
  }
  getAnimation(animationId) {
    return this._animationManager.getAnimation(animationId);
  }
  getActionDefinition(actionId) {
    return this._actionManager?.getActionDefinition(actionId) ?? null;
  }
  getDefaultActionDefinition() {
    return this._defaultAction;
  }
  getDefaultLayActionDefinition() {
    return this._defaultLayActionDefinition;
  }
  getActionDefinitionWithState(state) {
    return this._actionManager?.getActionDefinitionWithState(state) ?? null;
  }
  isMainAvatarSet(avatarSet) {
    return this._geometry?.isMainAvatarSet(avatarSet) ?? false;
  }
  sortActions(actions) {
    return this._actionManager?.sortActions(actions) ?? [];
  }
  maxFrames(actions) {
    let maxFrameCount = 0;
    for (let action of actions)
      if (action.definition != null) {
        maxFrameCount = Math.max(maxFrameCount, this._animationData.getFrameCount(action.definition));
      }
    return maxFrameCount;
  }
  getMandatorySetTypeIds(gender, clubLevel) {
    let idsByClubLevel = this._mandatorySetTypeIds.get(gender);
    if (idsByClubLevel == null) {
      idsByClubLevel = new Map();
      this._mandatorySetTypeIds.set(gender, idsByClubLevel);
    }
    let cachedIds = idsByClubLevel.get(clubLevel);
    if (cachedIds != null) return cachedIds;
    let mandatorySetTypeIds = this._figureData.getMandatorySetTypeIds(gender, clubLevel);
    idsByClubLevel.set(clubLevel, mandatorySetTypeIds);
    return mandatorySetTypeIds;
  }
  getDefaultPartSet(setTypeId, gender) {
    return this._figureData.getDefaultPartSet(setTypeId, gender);
  }
  getCanvasOffsets(actions, scale, direction) {
    return this._actionManager?.getCanvasOffsets(actions, scale, direction) ?? null;
  }
  getCanvas(scale, geometryType) {
    return this._geometry?.getCanvas(scale, geometryType) ?? null;
  }
  removeDynamicItems(avatarImage) {
    this._geometry?.removeDynamicItems(avatarImage);
  }
  getActiveBodyPartIds(activeActionData, avatar) {
    let activePartIds = [];
    let bodyPartIds = [];
    let geometryType = activeActionData.definition?.geometryType ?? "";
    if (activeActionData.definition?.isAnimation) {
      let animationKey = `${activeActionData.definition.state}.${activeActionData.actionParameter}`;
      let animation = this._animationManager.getAnimation(animationKey);
      if (animation != null) {
        activePartIds.push(...animation.getAnimatedBodyPartIds(0, activeActionData.overridingAction));
        for (let removedItemId of animation.removeData) {
          let bodyPartOfItem = this._geometry?.getBodyPartOfItem(geometryType, removedItemId, avatar) ?? null;
          if (bodyPartOfItem != null && !bodyPartIds.includes(bodyPartOfItem.id)) {
            bodyPartIds.push(bodyPartOfItem.id);
          }
        }
        if (animation.hasAddData())
          for (let addItem of animation.addData) {
            let bodyPart = this._geometry?.getBodyPart(geometryType, addItem.align) ?? null;
            if (bodyPart != null) {
              let itemDocument = new DOMParser().parseFromString(
                `<item id="${addItem.id}" x="0" y="0" z="0" radius="0.01" nx="0" ny="0" nz="-1" double="1" />`,
                "text/xml",
              );
              let partDocument = new DOMParser().parseFromString(`<part set-type="${addItem.id}" />`, "text/xml");
              bodyPart.addPart(itemDocument.documentElement, avatar);
              let partDefinition = this._partSetsData.addPartDefinition(partDocument.documentElement);
              partDefinition.appendToFigure = true;
              if (addItem.base === "") {
                partDefinition.staticId = 1;
              }
              if (!bodyPartIds.includes(bodyPart.id)) {
                bodyPartIds.push(bodyPart.id);
              }
            }
          }
      }
      for (let partId of activePartIds) {
        let bodyPart = this._geometry?.getBodyPart(geometryType, partId) ?? null;
        if (bodyPart != null && !bodyPartIds.includes(bodyPart.id)) {
          bodyPartIds.push(bodyPart.id);
        }
      }
    } else if (activeActionData.definition != null) {
      activePartIds.push(...this._partSetsData.getActiveParts(activeActionData.definition));
      for (let partId of activePartIds) {
        let bodyPartOfItem = this._geometry?.getBodyPartOfItem(geometryType, partId, avatar) ?? null;
        if (bodyPartOfItem != null && !bodyPartIds.includes(bodyPartOfItem.id)) {
          bodyPartIds.push(bodyPartOfItem.id);
        }
      }
    }
    return bodyPartIds;
  }
  getBodyPartsUnordered(avatarSet) {
    return this._geometry?.getBodyPartIdsInAvatarSet(avatarSet) ?? [];
  }
  getBodyParts(avatarSet, geometryType, direction) {
    let angle = AvatarDirectionAngle.DIRECTION_TO_ANGLE[direction] ?? 0;
    return this._geometry?.getBodyPartsAtAngle(avatarSet, angle, geometryType) ?? [];
  }
  getFrameBodyPartOffset(activeActionData, direction, frame, bodyPartId) {
    if (activeActionData.definition == null) return AnimationAction.DEFAULT_OFFSET;
    let action = this._animationData.getAction(activeActionData.definition);
    return action != null
      ? action.getFrameBodyPartOffset(direction, frame, bodyPartId)
      : AnimationAction.DEFAULT_OFFSET;
  }
  getParts(bodyPartId, avatarFigureContainer, activeActionData, geometryType, angle, removeData, avatar, map = null) {
    if (activeActionData == null || activeActionData.definition == null) return null;
    let activeParts = this._partSetsData.getActiveParts(activeActionData.definition);
    let animation = null;
    let figurePartContainers = [];
    let defaultFrames = [0];
    let action = this._animationData.getAction(activeActionData.definition);
    if (activeActionData.definition.isAnimation) {
      let animationKey = `${activeActionData.definition.state}.${activeActionData.actionParameter}`;
      animation = this._animationManager.getAnimation(animationKey);
      if (animation != null) {
        defaultFrames = this.getPopulatedArray(animation.frameCount(activeActionData.overridingAction));
        for (let animatedBodyPartId of animation.getAnimatedBodyPartIds(0, activeActionData.overridingAction))
          if (animatedBodyPartId === bodyPartId) {
            let bodyPart = this._geometry?.getBodyPart(geometryType, animatedBodyPartId) ?? null;
            if (bodyPart != null)
              for (let dynamicPart of bodyPart.getDynamicParts(avatar)) activeParts.push(dynamicPart.id);
          }
      }
    }
    let parts = this._geometry?.getParts(geometryType, bodyPartId, angle, activeParts, avatar) ?? [];
    let partTypeIds = avatarFigureContainer.getPartTypeIds();
    for (let partType of partTypeIds) {
      if (map?.get(partType) != null) continue;
      let partSetId = avatarFigureContainer.getPartSetId(partType);
      let partColorIds = avatarFigureContainer.getPartColorIds(partType);
      let setType = this._figureData.getSetType(partType);
      if (setType == null) continue;
      let palette = this._figureData.getPalette(setType.paletteID);
      if (palette == null) continue;
      let partSet = setType.getPartSet(partSetId);
      if (partSet != null) {
        removeData = removeData.concat(partSet.isPreSelectable);
        for (let setPart of partSet.parts) {
          if (!parts.includes(setPart.type)) continue;
          let frames = defaultFrames;
          if (action != null) {
            let part = action.getPart(setPart.type);
            if (part != null) {
              frames = part.frames;
            }
          }
          let actionDefinition = activeActionData.definition;
          if (!activeParts.includes(setPart.type)) {
            actionDefinition =
              activeActionData.definition.geometryType === GeometryType.HORIZONTAL
                ? (this._defaultLayActionDefinition ?? activeActionData.definition)
                : (this._defaultAction ?? activeActionData.definition);
          }
          let partDefinition = this._partSetsData.getPartDefinition(setPart.type);
          let flippedType = partDefinition == null ? setPart.type : partDefinition.flippedSetType;
          if (flippedType === "") {
            flippedType = setPart.type;
          }
          let color = null;
          if (partColorIds != null && partColorIds.length > setPart.colorLayerIndex - 1) {
            color = palette.getColor(partColorIds[setPart.colorLayerIndex - 1]);
          }
          figurePartContainers.push(
            new AvatarImagePartContainer(
              bodyPartId,
              setPart.type,
              String(setPart.id),
              color,
              frames,
              actionDefinition,
              setPart.colorLayerIndex > 0,
              setPart.paletteMap,
              flippedType,
            ),
          );
        }
      }
    }
    let partContainers = [];
    for (let partType of parts) {
      let hasFigureContainer = false;
      let partColor = null;
      let hasMappedPart = map?.get(partType) != null;
      for (let figurePartContainer of figurePartContainers)
        if (figurePartContainer.partType === partType) {
          if (hasMappedPart) {
            partColor = figurePartContainer.color;
          } else {
            hasFigureContainer = true;
            if (!removeData.includes(partType)) {
              partContainers.push(figurePartContainer);
            }
          }
        }
      if (hasFigureContainer) continue;
      if (hasMappedPart) {
        let mappedId = map?.get(partType) ?? "";
        let mappedFrames = defaultFrames;
        if (action != null) {
          let part = action.getPart(partType);
          if (part != null) {
            mappedFrames = part.frames;
          }
        }
        partContainers.push(
          new AvatarImagePartContainer(
            bodyPartId,
            partType,
            mappedId,
            partColor,
            mappedFrames,
            activeActionData.definition,
            partColor != null,
            -1,
            partType,
            false,
            1,
          ),
        );
        continue;
      }
      if (!activeParts.includes(partType)) continue;
      let bodyPartOfItem = this._geometry?.getBodyPartOfItem(geometryType, partType, avatar) ?? null;
      if (bodyPartOfItem == null || bodyPartId !== bodyPartOfItem.id) continue;
      let partDefinition = this._partSetsData.getPartDefinition(partType);
      if (partDefinition == null || !partDefinition.appendToFigure) continue;
      let partId = activeActionData.actionParameter !== "" ? activeActionData.actionParameter : "1";
      if (partDefinition.hasStaticId()) {
        partId = String(partDefinition.staticId);
      }
      let isBlended = false;
      let blend = 1;
      if (animation != null) {
        let addData = animation.getAddData(partType);
        if (addData != null) {
          isBlended = addData.isBlended;
          blend = addData.blend;
        }
      }
      let partFrames = defaultFrames;
      if (action != null) {
        let part = action.getPart(partType);
        if (part != null) {
          partFrames = part.frames;
        }
      }
      partContainers.push(
        new AvatarImagePartContainer(
          bodyPartId,
          partType,
          partId,
          null,
          partFrames,
          activeActionData.definition,
          false,
          -1,
          partType,
          isBlended,
          blend,
        ),
      );
    }
    return partContainers;
  }
  get figureData() {
    return this._figureData;
  }
  get animationManager() {
    return this._animationManager;
  }
  get renderManager() {
    return this._renderManager;
  }
  getPopulatedArray(count) {
    let indices = [];
    for (let i = 0; i < count; i++) indices.push(i);
    return indices;
  }
  displayGeometry(stage) {
    let bitmapData = new BitmapData(960, 540, false, 4294967295);
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    stage.addChild(bitmap);
    let centerX = bitmapData.width / 2;
    let centerY = bitmapData.height / 2;
    let scale = 200;
    for (let bodyPartId of this._geometry?.getBodyPartIdsInAvatarSet("full") ?? []) {
      let bodyPart = this._geometry?.getBodyPart("vertical", bodyPartId) ?? null;
      if (bodyPart == null) continue;
      let offsetX = bodyPart.location.x * scale;
      let offsetY = bodyPart.location.z * scale;
      let size = bodyPart.radius * scale;
      let shape = new Shape();
      shape.graphics.lineStyle(1, 4294901760, 1);
      shape.graphics.drawRect(0, 0, Math.max(2, size), Math.max(2, size));
      shape.x = centerX + offsetX;
      shape.y = centerY + offsetY;
      stage.addChild(shape);
      let textField = new TextField();
      textField.text = bodyPartId;
      textField.textColor = 4294901760;
      textField.x = centerX + offsetX + size - textField.textWidth - 5;
      textField.y = centerY + offsetY - 5;
      stage.addChild(textField);
    }
  }
  getItemIds() {
    let actionDefinition = this._actionManager?.getActionDefinition("CarryItem");
    return actionDefinition instanceof AvatarActionDefinition ? Array.from(actionDefinition.params.keys()) : [];
  }
};
