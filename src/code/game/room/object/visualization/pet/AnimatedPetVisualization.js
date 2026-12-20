var AnimatedPetVisualization = class AnimatedPetVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "AnimatedPetVisualization");
  }
  static HEAD_SPRITE_TAG = "head";
  static SADDLE_SPRITE_TAG = "saddle";
  static HAIR_SPRITE_TAG = "hair";
  static ADDITIONAL_SPRITE_COUNT = 1;
  static EXPERIENCE_BUBBLE_VISIBLE_IN_MS = 1e3;
  static EXPERIENCE_BUBBLE_ASSET_NAME = "pet_experience_bubble_png";
  static POSTURE_ANIMATION_INDEX = 0;
  static GESTURE_ANIMATION_INDEX = 1;
  static ANIMATION_INDEX_COUNT = 2;
  _validatedPosture = "";
  _validatedGesture = "";
  _isSleeping = false;
  _headDirection = 0;
  _experienceData = null;
  _experienceTimestamp = 0;
  _experience = 0;
  _petVisualizationData = null;
  _paletteName = "";
  _paletteIndex = -1;
  _customLayerIds = [];
  _customPartIds = [];
  _customPaletteIds = [];
  _color = 16777215;
  _headOnly = false;
  _isRiding = false;
  _animationStates = [];
  _animationOver = false;
  _headSprites = [];
  _nonHeadSprites = [];
  _saddleSprites = [];
  _previousAnimationDirection = -1;
  constructor() {
    for (super(); this._animationStates.length < AnimatedPetVisualization.ANIMATION_INDEX_COUNT;)
      this._animationStates.push(new AnimationStateData());
  }
  dispose() {
    super.dispose();
    for (let animationState of this._animationStates) animationState.dispose();
    this._experienceData?.dispose();
    this._experienceData = null;
    this._petVisualizationData = null;
  }
  getAnimationId(animationStateData) {
    return animationStateData.animationId;
  }
  initialize(petVisualizationData) {
    if (!(petVisualizationData instanceof AnimatedPetVisualizationData)) return false;
    this._petVisualizationData = petVisualizationData;
    let experienceBubbleAsset = petVisualizationData.commonAssets?.getAssetByName(
      AnimatedPetVisualization.EXPERIENCE_BUBBLE_ASSET_NAME,
    );
    if (experienceBubbleAsset != null) {
      this._experienceData = new ExperienceData(experienceBubbleAsset);
    }
    return super.initialize(petVisualizationData);
  }
  set direction(direction) {
    if (super.direction !== direction) {
      super.direction = direction;
      this.resetAnimation = true;
    }
  }
  get direction() {
    return super.direction;
  }
  update(roomGeometry, time, update, skipUpdate) {
    super.update(roomGeometry, time, update, skipUpdate);
    this.updateExperienceBubble(time);
  }
  updateAnimation(scale) {
    let direction = this.object?.getDirection()?.x ?? 0;
    if (direction !== this._previousAnimationDirection) {
      this._previousAnimationDirection = direction;
      this.resetAllAnimationFrames();
    }
    return super.updateAnimation(scale);
  }
  updateModel(scale) {
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null) return false;
    if (model.getUpdateID() !== this._modelUpdateId && this._petVisualizationData != null) {
      let posture = model.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
      let gesture = model.getString(RoomObjectVariableEnum.AVATAR_GESTURE);
      let number = model.getNumber(RoomObjectVariableEnum.AVATAR_POSTURE);
      if (!Number.isNaN(number)) {
        let postureCount = this._petVisualizationData.getPostureCount(this._visualizationScale);
        if (postureCount > 0) {
          posture =
            this._petVisualizationData.getPostureForAnimation(this._visualizationScale, number % postureCount, true) ??
            posture;
          gesture = "";
        }
      }
      let gestureNumber = model.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE);
      if (!Number.isNaN(gestureNumber)) {
        let gestureCount = this._petVisualizationData.getGestureCount(this._visualizationScale);
        if (gestureCount > 0) {
          gesture =
            this._petVisualizationData.getGestureForAnimation(this._visualizationScale, gestureNumber % gestureCount) ??
            gesture;
        }
      }
      this.validateActions(posture, gesture);
      let alphaMultiplier = model.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
      if (Number.isNaN(alphaMultiplier)) {
        alphaMultiplier = 1;
      }
      if (alphaMultiplier !== this.alphaMultiplier) {
        this.alphaMultiplier = alphaMultiplier;
        this._alphaChanged = true;
      }
      this._isSleeping = model.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0;
      let headDirectionNumber = model.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION);
      this._headDirection =
        !Number.isNaN(headDirectionNumber) && this._petVisualizationData.isAllowedToTurnHead
          ? headDirectionNumber
          : (object.getDirection()?.x ?? 0);
      this._experienceTimestamp = model.getNumber(RoomObjectVariableEnum.AVATAR_EXPERIENCE_TIMESTAMP);
      this._experience = model.getNumber(RoomObjectVariableEnum.AVATAR_GAINED_EXPERIENCE);
      let paletteIndex = model.getNumber(RoomObjectVariableEnum.PET_PALETTE_INDEX);
      if (paletteIndex !== this._paletteIndex) {
        this._paletteIndex = paletteIndex;
        this._paletteName = String(this._paletteIndex);
      }
      this._customLayerIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_LAYER_IDS) ?? [];
      this._customPartIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PART_IDS) ?? [];
      this._customPaletteIds = model.getNumberArray(RoomObjectVariableEnum.PET_CUSTOM_PALETTE_IDS) ?? [];
      let isRiding = model.getNumber(RoomObjectVariableEnum.PET_IS_RIDING);
      this._isRiding = !Number.isNaN(isRiding) && isRiding > 0;
      let color = model.getNumber(RoomObjectVariableEnum.PET_COLOR);
      if (!Number.isNaN(color) && color !== this._color) {
        this._color = color;
      }
      this._headOnly = model.getNumber(RoomObjectVariableEnum.PET_HEAD_ONLY) > 0;
    }
    return super.updateModel(scale);
  }
  updateLayerCount(layerCount, scale) {
    super.updateLayerCount(layerCount, scale);
    this._headSprites = [];
    this._nonHeadSprites = [];
    this._saddleSprites = [];
  }
  getAdditionalSpriteCount(scale) {
    return super.getAdditionalSpriteCount(scale) + AnimatedPetVisualization.ADDITIONAL_SPRITE_COUNT;
  }
  setAnimation(animationId) {}
  resetAllAnimationFrames() {
    this._animationOver = false;
    for (let animationState of this._animationStates) animationState.setLayerCount(this.animatedLayerCount);
  }
  updateAnimations(scale) {
    if (this._animationOver) return 0;
    let allOver = true;
    let changed = 0;
    for (let i = 0; i < this._animationStates.length; i++) {
      let animationState = this._animationStates[i];
      if (!(animationState == null || animationState.animationOver)) {
        changed |= this.updateFramesForAnimation(animationState, scale);
        if (animationState.animationOver) {
          if (
            FurnitureAnimationData.isTransitionFromAnimation(animationState.animationId) ||
            FurnitureAnimationData.isTransitionToAnimation(animationState.animationId)
          ) {
            this.setAnimationForIndex(i, animationState.animationAfterTransitionId);
            allOver = false;
          }
        } else {
          allOver = false;
        }
      }
    }
    this._animationOver = allOver;
    return changed;
  }
  getFrameNumber(scale, layerId) {
    for (let i = this._animationStates.length - 1; i >= 0; i--) {
      let frame = this._animationStates[i]?.getFrame(layerId);
      if (frame != null) return frame.id;
    }
    return super.getFrameNumber(scale, layerId);
  }
  getPostureForAssetFile(scale, assetFile) {
    let parts = assetFile.split("_");
    let animationPartIndex = parts.length;
    for (let i = 0; i < parts.length; i++)
      if (parts[i] === "64" || parts[i] === "32") {
        animationPartIndex = i + 3;
        break;
      }
    if (animationPartIndex >= parts.length || this._petVisualizationData == null) return null;
    let animationPart = (parts[animationPartIndex] ?? "").split("@")[0] ?? "";
    let animationIndex = Number.parseInt(animationPart, 10) / 100;
    return (
      this._petVisualizationData.getPostureForAnimation(scale, animationIndex, false) ??
      this._petVisualizationData.getGestureForAnimationId(scale, animationIndex)
    );
  }
  getSpriteXOffset(scale, direction, layerId) {
    let offset = super.getSpriteXOffset(scale, direction, layerId);
    for (let i = this._animationStates.length - 1; i >= 0; i--)
      offset += this._animationStates[i]?.getFrame(layerId)?.x ?? 0;
    return offset;
  }
  getSpriteYOffset(scale, direction, layerId) {
    let offset = super.getSpriteYOffset(scale, direction, layerId);
    for (let i = this._animationStates.length - 1; i >= 0; i--)
      offset += this._animationStates[i]?.getFrame(layerId)?.y ?? 0;
    return offset;
  }
  getAsset(assetName, customLayerId = -1) {
    if (this.assetCollection == null) return null;
    let index = this._customLayerIds.indexOf(customLayerId);
    let paletteName = this._paletteName;
    let partId = -1;
    if (index > -1) {
      partId = this._customPartIds[index] ?? -1;
      let paletteId = this._customPaletteIds[index] ?? -1;
      paletteName = paletteId > -1 ? String(paletteId) : this._paletteName;
    }
    if (partId > -1) {
      assetName += `_${partId}`;
    }
    return this.assetCollection.getAssetWithPalette(assetName, paletteName);
  }
  getSpriteZOffset(scale, direction, layerId) {
    return (
      this._petVisualizationData?.getZOffset(scale, this.getDirection(scale, layerId), layerId) ??
      LayerData.DEFAULT_Z_OFFSET
    );
  }
  getSpriteAssetName(scale, layerId) {
    if (
      (this._headOnly && this.isNonHeadSprite(layerId)) ||
      (this._isRiding && this.isSaddleSprite(layerId)) ||
      layerId > this._shadowLayerIndex
    )
      return "";
    let size = this.getSize(scale);
    if (layerId < this._shadowLayerIndex) {
      if (layerId >= FurnitureVisualizationData.LAYER_NAMES.length) return "";
      let layerName = FurnitureVisualizationData.LAYER_NAMES[layerId] ?? "";
      return size === 1
        ? `${this.type}_icon_${layerName}`
        : `${this.type}_${size}_${layerName}_${this.getDirection(scale, layerId)}_${this.getFrameNumber(size, layerId)}`;
    }
    return `${this.type}_${size}_sd_${this.getDirection(scale, layerId)}_0`;
  }
  getSpriteColor(scale, layerId, selectedColor) {
    return layerId < this._shadowLayerIndex ? this._color : 16777215;
  }
  updateExperienceBubble(time) {
    if (this._experienceData == null || ((this._experienceData.alpha = 0), this._experienceTimestamp <= 0)) return;
    let elapsed = time - this._experienceTimestamp;
    if (elapsed < AnimatedPetVisualization.EXPERIENCE_BUBBLE_VISIBLE_IN_MS) {
      this._experienceData.alpha = Math.trunc(
        Math.sin((elapsed / AnimatedPetVisualization.EXPERIENCE_BUBBLE_VISIBLE_IN_MS) * Math.PI) * 255,
      );
      this._experienceData.setExperience(this._experience);
    } else {
      this._experienceTimestamp = 0;
    }
    let sprite = this.getSprite(this.spriteCount - 1);
    if (sprite != null) {
      if (this._experienceData.alpha > 0 && this._experienceData.nativeTexture != null) {
        sprite.asset = null;
        sprite.nativeTexture = this._experienceData.nativeTexture;
        sprite.offsetX = -20;
        sprite.offsetY = -80;
        sprite.alpha = this._experienceData.alpha;
        sprite.visible = true;
      } else {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.visible = false;
      }
    }
  }
  validateActions(validatedPosture, validatedGesture) {
    if (this._petVisualizationData != null) {
      if (validatedPosture !== this._validatedPosture) {
        this._validatedPosture = validatedPosture;
        this.setAnimationForIndex(
          AnimatedPetVisualization.POSTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForPosture(this._visualizationScale, validatedPosture),
        );
      }
      if (this._petVisualizationData.getGestureDisabled(this._visualizationScale, validatedPosture)) {
        validatedGesture = "";
      }
      if (validatedGesture !== this._validatedGesture) {
        this._validatedGesture = validatedGesture;
        this.setAnimationForIndex(
          AnimatedPetVisualization.GESTURE_ANIMATION_INDEX,
          this._petVisualizationData.getAnimationForGesture(this._visualizationScale, validatedGesture),
        );
      }
    }
  }
  setAnimationForIndex(index, animationId) {
    let animationState = this._animationStates[index];
    if (animationState != null && this.setSubAnimation(animationState, animationId)) {
      this._animationOver = false;
    }
  }
  getDirection(scale, layerId) {
    return this.isHeadSprite(layerId)
      ? (this._petVisualizationData?.getDirectionValue(scale, this._headDirection) ?? this.direction)
      : this.direction;
  }
  isHeadSprite(layerId) {
    if (this._headSprites[layerId] == null) {
      let tag =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, layerId) ??
        "";
      this._headSprites[layerId] =
        tag === AnimatedPetVisualization.HEAD_SPRITE_TAG || tag === AnimatedPetVisualization.HAIR_SPRITE_TAG;
    }
    return this._headSprites[layerId] ?? false;
  }
  isNonHeadSprite(layerId) {
    if (this._nonHeadSprites[layerId] == null)
      if (layerId < this._shadowLayerIndex) {
        let tag =
          this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, layerId) ??
          "";
        this._nonHeadSprites[layerId] =
          tag.length > 0 &&
          tag !== AnimatedPetVisualization.HEAD_SPRITE_TAG &&
          tag !== AnimatedPetVisualization.HAIR_SPRITE_TAG;
      } else this._nonHeadSprites[layerId] = true;
    return this._nonHeadSprites[layerId] ?? false;
  }
  isSaddleSprite(layerId) {
    if (this._saddleSprites[layerId] == null) {
      let tag =
        this._petVisualizationData?.getTag(this._visualizationScale, DirectionData.USE_DEFAULT_DIRECTION, layerId) ??
        "";
      this._saddleSprites[layerId] = tag === AnimatedPetVisualization.SADDLE_SPRITE_TAG;
    }
    return this._saddleSprites[layerId] ?? false;
  }
};
