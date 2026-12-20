var AvatarImageCache = class AvatarImageCache {
  static {
    __name(this, "AvatarImageCache");
  }
  static DEFAULT_MAX_CACHE_STORAGE_TIME_MS = 6e4;
  static NAME_SEPARATOR = "_";
  static DEF_SEPARATOR = ".";
  static BASE_ACTION = "std";
  static LAY_BASE_ACTION = "lay";
  static PART_FACE = "fc";
  static PART_EYES = "ey";
  static PART_RIGHT_ITEM = "ri";
  static ACTION_WAVE = "wav";
  static ACTION_DRINK = "drk";
  static ACTION_BLOW = "blw";
  static ACTION_SIGN = "sig";
  static ACTION_RESPECT = "respect";
  static _partNameBuffer = null;
  static _partNameArray = null;
  static _numberStrings = null;
  static _untrimmedTextureCache = new WeakMap();
  _avatarStructure;
  _avatar;
  _assets;
  _scale;
  _cache = new HabboMap();
  _canvas = null;
  _disposed = false;
  _geometryType = "";
  _unionImages = [];
  _colorTransform = new ColorTransform();
  _matrix = new FlashMatrix();
  _serverRenderData = [];
  _largeScaledSmall = false;
  _baseAction = AvatarImageCache.BASE_ACTION;
  _cachedPartName = "";
  _cachedPartAsset = null;
  constructor(avatarStructure, avatar, assets, scale, largeScaledSmall) {
    this._avatarStructure = avatarStructure;
    this._avatar = avatar;
    this._assets = assets;
    this._scale = scale;
    this._largeScaledSmall = largeScaledSmall;
    if (AvatarImageCache._partNameBuffer == null) {
      AvatarImageCache._partNameBuffer = new ByteStringBuffer();
    }
    if (AvatarImageCache._partNameArray == null) {
      AvatarImageCache._partNameArray = [
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
      ];
    }
    if (AvatarImageCache._numberStrings == null) {
      AvatarImageCache._numberStrings = [];
      for (let i = 0; i < 1e4; i++) AvatarImageCache._numberStrings.push(i.toString());
    }
  }
  dispose() {
    if (!this._disposed) {
      this._avatarStructure = null;
      this._avatar = null;
      this._assets = null;
      for (let key of this._cache.getKeys()) this._cache.getValue(key)?.dispose();
      this._cache.dispose();
      this._canvas = null;
      this._disposed = true;
    }
  }
  reset() {
    for (let key of this._cache.getKeys()) this._cache.getValue(key)?.dispose();
    this._cache.reset();
    this._canvas = null;
    this._baseAction = AvatarImageCache.BASE_ACTION;
  }
  disposeInactiveActions(maxStorageTime = AvatarImageCache.DEFAULT_MAX_CACHE_STORAGE_TIME_MS) {
    let timer = getTimer();
    for (let key of this._cache.getKeys()) this._cache.getValue(key)?.disposeActions(maxStorageTime, timer);
  }
  resetBodyPartCache(activeActionData) {
    for (let bodyPartCache of this._cache.getValues()) bodyPartCache?.setAction(activeActionData, 0);
  }
  setDirection(geometryType, direction) {
    let bodyPartsUnordered = this._avatarStructure?.getBodyPartsUnordered(geometryType) ?? [];
    for (let bodyPartId of bodyPartsUnordered) this.getBodyPartCache(bodyPartId)?.setDirection(direction);
  }
  setAction(activeActionData, lastAccessTime) {
    let activeBodyPartIds = this._avatarStructure?.getActiveBodyPartIds(activeActionData, this._avatar) ?? [];
    for (let bodyPartId of activeBodyPartIds)
      this.getBodyPartCache(bodyPartId)?.setAction(activeActionData, lastAccessTime);
  }
  setGeometryType(geometryType) {
    if (this._geometryType !== geometryType) {
      if (
        (this._geometryType === GeometryType.SITTING && geometryType === GeometryType.VERTICAL) ||
        (this._geometryType === GeometryType.VERTICAL && geometryType === GeometryType.SITTING) ||
        this._geometryType === GeometryType.SNOWSTORMHORIZONTAL ||
        geometryType === GeometryType.SNOWSTORMHORIZONTAL
      ) {
        this._geometryType = geometryType;
        this._canvas = null;
        this._baseAction = this.getDefaultActionFromGeometryType(this._geometryType);
        return;
      }
      this.disposeInactiveActions(0);
      this._geometryType = geometryType;
      this._canvas = null;
      this._baseAction = this.getDefaultActionFromGeometryType(this._geometryType);
    }
  }
  resolveFrameForAction(action, frame) {
    let resolvedFrame = action.definition?.startFromFrameZero ? frame - action.startFrame : frame;
    if (
      action.actionParameter === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER &&
      (action.actionType === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT ||
        action.actionType === AvatarAction.POSTURE_SNOWWAR_DIE_BACK)
    ) {
      let lastFrame = Math.max(0, (this._avatarStructure?.maxFrames([action]) ?? 1) - 1);
      return Math.min(resolvedFrame, lastFrame);
    }
    return resolvedFrame;
  }
  getImageContainer(bodyPartId, frame, isServerRender = false) {
    let bodyPartCache = this.getBodyPartCache(bodyPartId);
    if (bodyPartCache == null) {
      bodyPartCache = new AvatarImageBodyPartCache();
      this._cache.add(bodyPartId, bodyPartCache);
    }
    let direction = bodyPartCache.getDirection();
    let resolvedFrame = frame;
    let bodyPartAction = bodyPartCache.getAction();
    let activeAction = bodyPartAction;
    let removeData = [];
    let itemOverrides = new Map();
    let animationOffset = new FlashPoint();
    if (activeAction == null || activeAction.definition == null) return null;
    resolvedFrame = this.resolveFrameForAction(activeAction, resolvedFrame);
    if (activeAction.definition.isAnimation) {
      let animationDirection = direction;
      let animation = this._avatarStructure?.getAnimation(
        `${activeAction.definition.state}${AvatarImageCache.DEF_SEPARATOR}${activeAction.actionParameter}`,
      );
      let animationFrame = frame - activeAction.startFrame;
      if (animation != null) {
        let layerData = animation.getLayerData(animationFrame, bodyPartId, activeAction.overridingAction);
        if (layerData != null) {
          animationDirection = direction + layerData.directionOffset;
          if (layerData.directionOffset < 0) {
            if (animationDirection < 0) {
              animationDirection = 8 + animationDirection;
            } else {
              if (animationDirection > 7) {
                animationDirection = 8 - animationDirection;
              }
            }
          } else {
            if (animationDirection < 0) {
              animationDirection += 8;
            } else {
              if (animationDirection > 7) {
                animationDirection -= 8;
              }
            }
          }
          if (this._scale === AvatarScaleType.LARGE) {
            animationOffset = new FlashPoint(layerData.dx, layerData.dy);
          } else {
            animationOffset = new FlashPoint(layerData.dx / 2, layerData.dy / 2);
          }
          if (!layerData._frameSourceIsCounter) {
            resolvedFrame = layerData.animationFrame;
          }
          if (layerData.action != null) {
            activeAction = layerData.action;
          }
          if (layerData.type === AnimationLayerData.TYPE_BODYPART) {
            if (layerData.action != null) {
              bodyPartAction = layerData.action;
            }
            direction = animationDirection;
          } else {
            if (layerData.type === AnimationLayerData.TYPE_FX) {
              direction = animationDirection;
            }
          }
          itemOverrides = new Map();
          for (let itemKey of layerData.items.getKeys()) {
            let value = layerData.items.getValue(itemKey);
            if (value != null) {
              itemOverrides.set(itemKey, value);
            }
          }
        }
        removeData.push(...animation.removeData);
      }
    }
    let cacheAction = bodyPartAction ?? activeAction;
    let actionCache = bodyPartCache.getActionCache(cacheAction);
    if (actionCache == null || isServerRender) {
      actionCache = new AvatarImageActionCache();
      bodyPartCache.updateActionCache(cacheAction, actionCache);
    }
    let directionCache = actionCache.getDirectionCache(direction);
    if (directionCache == null || isServerRender) {
      let parts =
        this._avatarStructure?.getParts(
          bodyPartId,
          this._avatar?.getFigure(),
          cacheAction,
          this._geometryType,
          direction,
          removeData,
          this._avatar,
          itemOverrides,
        ) ?? null;
      if (parts == null) return null;
      directionCache = new AvatarImageDirectionCache(parts);
      actionCache.updateDirectionCache(direction, directionCache);
    }
    let frameBodyPartOffset =
      this._avatarStructure?.getFrameBodyPartOffset(cacheAction, direction, resolvedFrame, bodyPartId) ??
      new FlashPoint();
    let offset = animationOffset.add(frameBodyPartOffset);
    let container = directionCache.getImageContainer(resolvedFrame);
    if (container == null || isServerRender) {
      let length = this._serverRenderData.length;
      container = this.renderBodyPart(
        direction,
        directionCache.getPartList(),
        resolvedFrame,
        activeAction,
        isServerRender,
      );
      if (isServerRender)
        for (let i = length; i < this._serverRenderData.length; i++) {
          let renderEntry = this._serverRenderData[i];
          renderEntry.x += offset.x;
          renderEntry.y += offset.y;
        }
      if (container != null && !isServerRender && container.isCacheable)
        directionCache.updateImageContainer(container, resolvedFrame);
      else if (container == null) return null;
    }
    container.offset = offset;
    return container;
  }
  getNativeImageContainer(bodyPartId, frame, isServerRender = false) {
    let bodyPartCache = this.getBodyPartCache(bodyPartId);
    if (bodyPartCache == null) {
      bodyPartCache = new AvatarImageBodyPartCache();
      this._cache.add(bodyPartId, bodyPartCache);
    }
    let direction = bodyPartCache.getDirection();
    let resolvedFrame = frame;
    let bodyPartAction = bodyPartCache.getAction();
    let activeAction = bodyPartAction;
    let removeData = [];
    let itemOverrides = new Map();
    let animationOffset = new FlashPoint();
    if (activeAction == null || activeAction.definition == null) return null;
    resolvedFrame = this.resolveFrameForAction(activeAction, resolvedFrame);
    if (activeAction.definition.isAnimation) {
      let animationDirection = direction;
      let animation = this._avatarStructure?.getAnimation(
        `${activeAction.definition.state}${AvatarImageCache.DEF_SEPARATOR}${activeAction.actionParameter}`,
      );
      let animationFrame = frame - activeAction.startFrame;
      if (animation != null) {
        let layerData = animation.getLayerData(animationFrame, bodyPartId, activeAction.overridingAction);
        if (layerData != null) {
          animationDirection = direction + layerData.directionOffset;
          if (layerData.directionOffset < 0) {
            if (animationDirection < 0) {
              animationDirection = 8 + animationDirection;
            } else {
              if (animationDirection > 7) {
                animationDirection = 8 - animationDirection;
              }
            }
          } else {
            if (animationDirection < 0) {
              animationDirection += 8;
            } else {
              if (animationDirection > 7) {
                animationDirection -= 8;
              }
            }
          }
          if (this._scale === AvatarScaleType.LARGE) {
            animationOffset = new FlashPoint(layerData.dx, layerData.dy);
          } else {
            animationOffset = new FlashPoint(layerData.dx / 2, layerData.dy / 2);
          }
          if (!layerData._frameSourceIsCounter) {
            resolvedFrame = layerData.animationFrame;
          }
          if (layerData.action != null) {
            activeAction = layerData.action;
          }
          if (layerData.type === AnimationLayerData.TYPE_BODYPART) {
            if (layerData.action != null) {
              bodyPartAction = layerData.action;
            }
            direction = animationDirection;
          } else {
            if (layerData.type === AnimationLayerData.TYPE_FX) {
              direction = animationDirection;
            }
          }
          itemOverrides = new Map();
          for (let itemKey of layerData.items.getKeys()) {
            let value = layerData.items.getValue(itemKey);
            if (value != null) {
              itemOverrides.set(itemKey, value);
            }
          }
        }
        removeData.push(...animation.removeData);
      }
    }
    let cacheAction = bodyPartAction ?? activeAction;
    let actionCache = bodyPartCache.getActionCache(cacheAction);
    if (actionCache == null || isServerRender) {
      actionCache = new AvatarImageActionCache();
      bodyPartCache.updateActionCache(cacheAction, actionCache);
    }
    let directionCache = actionCache.getDirectionCache(direction);
    if (directionCache == null || isServerRender) {
      let parts =
        this._avatarStructure?.getParts(
          bodyPartId,
          this._avatar?.getFigure(),
          cacheAction,
          this._geometryType,
          direction,
          removeData,
          this._avatar,
          itemOverrides,
        ) ?? null;
      if (parts == null) return null;
      directionCache = new AvatarImageDirectionCache(parts);
      actionCache.updateDirectionCache(direction, directionCache);
    }
    let container = directionCache.getNativeImageContainer(resolvedFrame);
    if (container == null || isServerRender) {
      container = this.renderBodyPartNative(
        direction,
        directionCache.getPartList(),
        resolvedFrame,
        activeAction,
        isServerRender,
      );
      if (container != null && !isServerRender && container.isCacheable)
        directionCache.updateNativeImageContainer(container, resolvedFrame);
      else if (container == null) return null;
    }
    let frameBodyPartOffset =
      this._avatarStructure?.getFrameBodyPartOffset(cacheAction, direction, resolvedFrame, bodyPartId) ??
      new FlashPoint();
    container.offset = animationOffset.add(frameBodyPartOffset);
    return container;
  }
  getServerRenderData() {
    let serverRenderData = this._serverRenderData;
    this._serverRenderData = [];
    return serverRenderData;
  }
  getBodyPartCache(bodyPartId) {
    let bodyPartCache = this._cache.getValue(bodyPartId) ?? null;
    if (bodyPartCache == null) {
      bodyPartCache = new AvatarImageBodyPartCache();
      this._cache.add(bodyPartId, bodyPartCache);
    }
    return bodyPartCache;
  }
  renderBodyPart(direction, parts, frame, activeActionData, isServerRender = false) {
    if (parts.length === 0 || !this.ensureCanvas()) return null;
    let isFlipped = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[direction] ?? false;
    let assetPartDefinition = activeActionData.definition?.assetPartDefinition ?? "";
    let isComplete = true;
    let faceOffset = null;
    for (let i = parts.length - 1; i >= 0; i--) {
      let part = parts[i];
      if (
        part == null ||
        (direction === 7 &&
          (part.partType === AvatarImageCache.PART_FACE || part.partType === AvatarImageCache.PART_EYES)) ||
        (part.partType === AvatarImageCache.PART_RIGHT_ITEM && (part.partId == null || part.partId === ""))
      )
        continue;
      let partType = part.partType;
      let partId = part.partId ?? "";
      let frameDefinition = part.getFrameDefinition(frame);
      let frameNumber = 0;
      if (frameDefinition != null) {
        frameNumber = frameDefinition.number;
        if (frameDefinition.assetPartDefinition != null && frameDefinition.assetPartDefinition.length > 0) {
          assetPartDefinition = frameDefinition.assetPartDefinition;
        }
      } else {
        frameNumber = part.getFrameIndex(frame);
      }
      let assetDirection = direction;
      let flipH = false;
      if (isFlipped) {
        if (
          (assetPartDefinition === AvatarImageCache.ACTION_WAVE &&
            [
              AvatarFigurePartType.LEFT_HAND,
              AvatarFigurePartType.LEFT_SLEEVE,
              AvatarFigurePartType.LEFT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_LEFT,
            ].includes(partType)) ||
          (assetPartDefinition === AvatarImageCache.ACTION_DRINK &&
            [
              AvatarFigurePartType.RIGHT_HAND,
              AvatarFigurePartType.RIGHT_SLEEVE,
              AvatarFigurePartType.RIGHT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_RIGHT,
            ].includes(partType)) ||
          (assetPartDefinition === AvatarImageCache.ACTION_BLOW && partType === AvatarFigurePartType.RIGHT_HAND) ||
          (assetPartDefinition === AvatarImageCache.ACTION_SIGN && partType === AvatarFigurePartType.LEFT_HAND) ||
          (assetPartDefinition === AvatarImageCache.ACTION_RESPECT && partType === AvatarFigurePartType.LEFT_HAND) ||
          partType === AvatarFigurePartType.RIGHT_HAND_ITEM ||
          partType === AvatarFigurePartType.LEFT_HAND_ITEM ||
          partType === AvatarFigurePartType.CHEST_PRINT
        ) {
          flipH = true;
        } else {
          if (direction === 4) {
            assetDirection = 2;
          } else {
            if (direction === 5) {
              assetDirection = 1;
            } else {
              if (direction === 6) {
                assetDirection = 0;
              }
            }
          }
          if (part.flippedPartType !== partType) {
            partType = part.flippedPartType;
          }
        }
      }
      let asset = this.tryResolveAsset(assetPartDefinition, partType, partId, assetDirection, frameNumber);
      let cachedPartName = this._cachedPartName;
      if (asset == null) continue;
      let content = asset.content;
      if (content == null) {
        isComplete = false;
        continue;
      }
      let hasTransform = false;
      if (part.isColorable && part.color != null) {
        let colorTransform = part.color.colorTransform;
        if (colorTransform == null) continue;
        this._colorTransform.redMultiplier = colorTransform.redMultiplier;
        this._colorTransform.greenMultiplier = colorTransform.greenMultiplier;
        this._colorTransform.blueMultiplier = colorTransform.blueMultiplier;
        this._colorTransform.alphaMultiplier = colorTransform.alphaMultiplier;
        this._colorTransform.redOffset = colorTransform.redOffset;
        this._colorTransform.greenOffset = colorTransform.greenOffset;
        this._colorTransform.blueOffset = colorTransform.blueOffset;
        this._colorTransform.alphaOffset = colorTransform.alphaOffset;
        hasTransform = true;
      } else {
        this._colorTransform.redMultiplier = 1;
        this._colorTransform.greenMultiplier = 1;
        this._colorTransform.blueMultiplier = 1;
        this._colorTransform.alphaMultiplier = 1;
        this._colorTransform.redOffset = 0;
        this._colorTransform.greenOffset = 0;
        this._colorTransform.blueOffset = 0;
        this._colorTransform.alphaOffset = 0;
      }
      if (part.isBlendable) {
        this._colorTransform.concat(part.blendTransform);
        hasTransform = true;
      }
      let offset = asset.offset.clone();
      if (flipH) {
        offset.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      let colorTransformCopy = null;
      if (hasTransform) {
        colorTransformCopy = new ColorTransform();
        colorTransformCopy.concat(this._colorTransform);
      }
      if (isServerRender) {
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.name = this._assets?.getAssetName(cachedPartName) ?? cachedPartName;
        roomObjectSpriteData.x = -offset.x - 33;
        roomObjectSpriteData.y = -offset.y;
        roomObjectSpriteData.z = this._serverRenderData.length * -1e-4;
        roomObjectSpriteData.width = asset.rectangle.width;
        roomObjectSpriteData.height = asset.rectangle.height;
        roomObjectSpriteData.flipH = flipH;
        if (assetPartDefinition === "lay") {
          roomObjectSpriteData.x += 53;
        }
        if (isFlipped) {
          roomObjectSpriteData.flipH = !roomObjectSpriteData.flipH;
          if (roomObjectSpriteData.flipH) {
            roomObjectSpriteData.x = -roomObjectSpriteData.x - content.width;
          } else {
            roomObjectSpriteData.x += 65;
          }
        }
        if (part.isColorable && colorTransformCopy != null) {
          roomObjectSpriteData.color = `0x${AvatarImageCache.convertColorToHex(colorTransformCopy.redMultiplier)}${AvatarImageCache.convertColorToHex(colorTransformCopy.greenMultiplier)}${AvatarImageCache.convertColorToHex(colorTransformCopy.blueMultiplier)}`;
        }
        this._serverRenderData.push(roomObjectSpriteData);
      }
      if (part.partType === AvatarImageCache.PART_FACE) {
        faceOffset = offset.clone();
      }
      this._unionImages.push(new AvatarImageData(content, asset.rectangle, offset, flipH, colorTransformCopy));
    }
    if (this._unionImages.length === 0) return null;
    let unionImage = this.createUnionImage(this._unionImages, isFlipped);
    if (!this.ensureCanvas()) return null;
    let baselineY = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let unionRegPoint = unionImage.regPoint;
    if (this._largeScaledSmall) {
      unionRegPoint = new FlashPoint(unionRegPoint.x / 2, unionRegPoint.y / 2);
    }
    let flashPoint = new FlashPoint(-unionRegPoint.x, baselineY - unionRegPoint.y);
    for (
      isFlipped && assetPartDefinition !== "lay" && (flashPoint.x += this._scale === AvatarScaleType.LARGE ? 67 : 31);
      this._unionImages.length > 0;
    )
      this._unionImages.pop()?.dispose();
    let bitmap = unionImage.bitmap;
    return bitmap == null
      ? (unionImage.dispose(), null)
      : (this._largeScaledSmall && (bitmap = BitmapHelper.resampleBitmapData(bitmap, 0.5)),
        new AvatarImageBodyPartContainer(bitmap, flashPoint, isComplete, faceOffset));
  }
  renderBodyPartNative(direction, parts, frame, activeActionData, isServerRender = false) {
    if (parts.length === 0 || !this.ensureCanvas()) return null;
    let isFlipped = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[direction] ?? false;
    let assetPartDefinition = activeActionData.definition?.assetPartDefinition ?? "";
    let isComplete = true;
    let faceOffset = null;
    let layers = [];
    for (let i = parts.length - 1; i >= 0; i--) {
      let part = parts[i];
      if (
        part == null ||
        (direction === 7 &&
          (part.partType === AvatarImageCache.PART_FACE || part.partType === AvatarImageCache.PART_EYES)) ||
        (part.partType === AvatarImageCache.PART_RIGHT_ITEM && (part.partId == null || part.partId === ""))
      )
        continue;
      let partType = part.partType;
      let partId = part.partId ?? "";
      let frameDefinition = part.getFrameDefinition(frame);
      let frameNumber = 0;
      if (frameDefinition != null) {
        frameNumber = frameDefinition.number;
        if (frameDefinition.assetPartDefinition != null && frameDefinition.assetPartDefinition.length > 0) {
          assetPartDefinition = frameDefinition.assetPartDefinition;
        }
      } else {
        frameNumber = part.getFrameIndex(frame);
      }
      let assetDirection = direction;
      let flipH = false;
      if (isFlipped) {
        if (
          (assetPartDefinition === AvatarImageCache.ACTION_WAVE &&
            [
              AvatarFigurePartType.LEFT_HAND,
              AvatarFigurePartType.LEFT_SLEEVE,
              AvatarFigurePartType.LEFT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_LEFT,
            ].includes(partType)) ||
          (assetPartDefinition === AvatarImageCache.ACTION_DRINK &&
            [
              AvatarFigurePartType.RIGHT_HAND,
              AvatarFigurePartType.RIGHT_SLEEVE,
              AvatarFigurePartType.RIGHT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_RIGHT,
            ].includes(partType)) ||
          (assetPartDefinition === AvatarImageCache.ACTION_BLOW && partType === AvatarFigurePartType.RIGHT_HAND) ||
          (assetPartDefinition === AvatarImageCache.ACTION_SIGN && partType === AvatarFigurePartType.LEFT_HAND) ||
          (assetPartDefinition === AvatarImageCache.ACTION_RESPECT && partType === AvatarFigurePartType.LEFT_HAND) ||
          partType === AvatarFigurePartType.RIGHT_HAND_ITEM ||
          partType === AvatarFigurePartType.LEFT_HAND_ITEM ||
          partType === AvatarFigurePartType.CHEST_PRINT
        ) {
          flipH = true;
        } else {
          if (direction === 4) {
            assetDirection = 2;
          } else {
            if (direction === 5) {
              assetDirection = 1;
            } else {
              if (direction === 6) {
                assetDirection = 0;
              }
            }
          }
          if (part.flippedPartType !== partType) {
            partType = part.flippedPartType;
          }
        }
      }
      let asset = this.tryResolveAsset(assetPartDefinition, partType, partId, assetDirection, frameNumber);
      let cachedPartName = this._cachedPartName;
      if (asset == null) continue;
      let untrimmedTexture = AvatarImageCache.getUntrimmedTexture(asset.nativeTexture);
      if (untrimmedTexture == null) {
        isComplete = false;
        continue;
      }
      let flashRectangle = new FlashRectangle(
        0,
        0,
        Math.max(1, Math.round(untrimmedTexture.width)),
        Math.max(1, Math.round(untrimmedTexture.height)),
      );
      let alpha = 1;
      let tint = 16777215;
      if (part.isColorable && part.color?.colorTransform != null) {
        alpha *= part.color.colorTransform.alphaMultiplier;
        tint = AvatarImageCache.multiplyTints(tint, AvatarImageCache.colorTransformToTint(part.color.colorTransform));
      }
      if (part.isBlendable) {
        alpha *= part.blendTransform.alphaMultiplier;
        tint = AvatarImageCache.multiplyTints(tint, AvatarImageCache.colorTransformToTint(part.blendTransform));
      }
      let offset = asset.offset.clone();
      if (flipH) {
        offset.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      if (isServerRender) {
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.name = this._assets?.getAssetName(cachedPartName) ?? cachedPartName;
        roomObjectSpriteData.x = -offset.x - 33;
        roomObjectSpriteData.y = -offset.y;
        roomObjectSpriteData.z = this._serverRenderData.length * -1e-4;
        roomObjectSpriteData.width = asset.rectangle.width;
        roomObjectSpriteData.height = asset.rectangle.height;
        roomObjectSpriteData.flipH = flipH;
        if (assetPartDefinition === "lay") {
          roomObjectSpriteData.x += 53;
        }
        if (isFlipped) {
          roomObjectSpriteData.flipH = !roomObjectSpriteData.flipH;
          if (roomObjectSpriteData.flipH) {
            roomObjectSpriteData.x = -roomObjectSpriteData.x - Math.round(flashRectangle.width);
          } else {
            roomObjectSpriteData.x += 65;
          }
        }
        if (tint !== 16777215) {
          roomObjectSpriteData.color = `0x${tint.toString(16).padStart(6, "0")}`;
        }
        this._serverRenderData.push(roomObjectSpriteData);
      }
      if (part.partType === AvatarImageCache.PART_FACE) {
        faceOffset = offset.clone();
      }
      layers.push({
        texture: untrimmedTexture,
        rect: flashRectangle,
        regPoint: AvatarImageCache.resolveRegPoint(offset, flashRectangle, flipH),
        flipH,
        tint,
        alpha,
        offsetRect: AvatarImageCache.resolveOffsetRect(offset, flashRectangle, flipH),
      });
    }
    if (layers.length === 0) return null;
    let composite = this.renderPartsToTexture(layers, isFlipped);
    if (composite == null || !this.ensureCanvas()) return null;
    let baselineY = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let regPoint = composite.regPoint;
    let flashPoint = new FlashPoint(-regPoint.x, baselineY - regPoint.y);
    if (isFlipped && assetPartDefinition !== "lay") {
      flashPoint.x += this._scale === AvatarScaleType.LARGE ? 67 : 31;
    }
    return new AvatarImageBodyPartContainer(null, flashPoint, isComplete, faceOffset, composite.texture, true);
  }
  ensureCanvas() {
    return !(
      this._canvas == null &&
      ((this._canvas = this._avatarStructure?.getCanvas(this._scale, this._geometryType) ?? null), this._canvas == null)
    );
  }
  tryResolveAsset(assetPartDefinition, partType, partId, direction, frame) {
    let scale = this._largeScaledSmall ? AvatarScaleType.LARGE : this._scale;
    let partNameArray = AvatarImageCache._partNameArray;
    partNameArray[0] = scale;
    partNameArray[2] = assetPartDefinition;
    partNameArray[4] = partType;
    partNameArray[6] = partId;
    partNameArray[8] = AvatarImageCache._numberStrings[direction] ?? direction.toString();
    partNameArray[10] = AvatarImageCache._numberStrings[frame] ?? frame.toString();
    return this.tryGetAssetWithArray(partNameArray)
      ? this._cachedPartAsset
      : ((partNameArray[10] = AvatarImageCache._numberStrings[0]),
        this.tryGetAssetWithArray(partNameArray)
          ? this._cachedPartAsset
          : ((partNameArray[2] = this._baseAction),
            (partNameArray[10] = AvatarImageCache._numberStrings[frame] ?? frame.toString()),
            this.tryGetAssetWithArray(partNameArray)
              ? this._cachedPartAsset
              : ((partNameArray[10] = AvatarImageCache._numberStrings[0]),
                this.tryGetAssetWithArray(partNameArray) ? this._cachedPartAsset : null)));
  }
  tryGetAssetWithArray(nameParts) {
    let partNameBuffer = AvatarImageCache._partNameBuffer;
    partNameBuffer.length = 0;
    partNameBuffer.appendStringArray(nameParts);
    this._cachedPartName = partNameBuffer.toString();
    this._cachedPartAsset = TypeCast.as({
      value: this._assets?.getAssetByName(this._cachedPartName) ?? null,
      classType: BitmapDataAsset,
    });
    return this._cachedPartAsset != null;
  }
  getDefaultActionFromGeometryType(geometryType) {
    return geometryType === GeometryType.HORIZONTAL ? AvatarImageCache.LAY_BASE_ACTION : AvatarImageCache.BASE_ACTION;
  }
  static convertColorToHex(multiplier) {
    let hex = Math.round(multiplier * 255).toString(16);
    if (hex.length < 2) {
      hex = `0${hex}`;
    }
    return hex;
  }
  renderPartsToTexture(layers, isFlipped) {
    let bounds = new FlashRectangle();
    for (let layer of layers) bounds = bounds.union(layer.offsetRect);
    let width = Math.max(1, Math.ceil(bounds.width));
    let height = Math.max(1, Math.ceil(bounds.height));
    let flashPoint = new FlashPoint(-bounds.left, -bounds.top);
    let container = new Container();
    let hitParts = [];
    for (let layer of layers) {
      let position = flashPoint.subtract(layer.regPoint);
      if (isFlipped) {
        position.x = width - (position.x + Math.round(layer.rect.width));
      }
      let mirrored = !(isFlipped && layer.flipH) && (isFlipped || layer.flipH);
      let sprite = new Sprite(layer.texture);
      let x = Math.round(position.x);
      let y = Math.round(position.y);
      if (mirrored) {
        sprite.scale.x = -1;
        sprite.x = x + Math.round(layer.rect.width);
      } else {
        sprite.x = x;
      }
      sprite.y = y;
      sprite.tint = layer.tint;
      sprite.alpha = layer.alpha;
      container.addChild(sprite);
      hitParts.push({
        texture: layer.texture,
        x,
        y,
        width: Math.max(1, Math.round(layer.rect.width)),
        height: Math.max(1, Math.round(layer.rect.height)),
        flipH: mirrored,
      });
    }
    let texture = AvatarImageCache.renderContainerToTexture(container, width, height);
    container.destroy({ children: true });
    return texture == null
      ? null
      : (AvatarImageCache.attachCompositeHitMask(texture, width, height, hitParts), { texture, regPoint: flashPoint });
  }
  createUnionImage(images, isFlipped) {
    let bounds = new FlashRectangle();
    for (let image of images) bounds = bounds.union(image.offsetRect);
    let flashPoint = new FlashPoint(-bounds.left, -bounds.top);
    let bitmapData = new BitmapData(bounds.width, bounds.height, true, 16777215);
    for (let image of images) {
      let bitmap = image.bitmap;
      if (bitmap == null) continue;
      let position = flashPoint.subtract(image.regPoint);
      if (isFlipped) {
        position.x = bitmapData.width - (position.x + image.rect.width);
      }
      if (!(isFlipped && image.flipH) && (isFlipped || image.flipH)) {
        this._matrix.a = -1;
        this._matrix.tx = image.rect.x + image.rect.width + position.x;
        this._matrix.ty = position.y - image.rect.y;
        bounds.x = position.x;
        bounds.y = position.y;
        bounds.width = image.rect.width;
        bounds.height = image.rect.height;
        bitmapData.draw(bitmap, this._matrix, image.colorTransform, null, bounds);
      } else {
        if (image.colorTransform != null) {
          this._matrix.a = 1;
          this._matrix.tx = position.x - image.rect.x;
          this._matrix.ty = position.y - image.rect.y;
          bounds.x = position.x;
          bounds.y = position.y;
          bounds.width = image.rect.width;
          bounds.height = image.rect.height;
          bitmapData.draw(bitmap, this._matrix, image.colorTransform, null, bounds);
        } else {
          bitmapData.copyPixels(bitmap, image.rect, position, null, null, true);
        }
      }
    }
    return new AvatarImageData(bitmapData, bitmapData.rect, flashPoint, isFlipped, null);
  }
  static resolveRegPoint(offset, rect, flipH) {
    let regPoint = offset.clone();
    if (flipH) {
      regPoint.x = -regPoint.x + Math.round(rect.width);
    }
    return regPoint;
  }
  static resolveOffsetRect(offset, rect, flipH) {
    let regPoint = AvatarImageCache.resolveRegPoint(offset, rect, flipH);
    return new FlashRectangle(-regPoint.x, -regPoint.y, Math.round(rect.width), Math.round(rect.height));
  }
  static colorTransformToTint(colorTransform) {
    let red = Math.max(0, Math.min(255, Math.round(colorTransform.redMultiplier * 255)));
    let green = Math.max(0, Math.min(255, Math.round(colorTransform.greenMultiplier * 255)));
    let blue = Math.max(0, Math.min(255, Math.round(colorTransform.blueMultiplier * 255)));
    return ((red << 16) | (green << 8) | blue) >>> 0;
  }
  static multiplyTints(tintA, tintB) {
    let redA = (tintA >> 16) & 255;
    let greenA = (tintA >> 8) & 255;
    let blueA = tintA & 255;
    let redB = (tintB >> 16) & 255;
    let greenB = (tintB >> 8) & 255;
    let blueB = tintB & 255;
    return (
      ((Math.round((redA * redB) / 255) << 16) |
        (Math.round((greenA * greenB) / 255) << 8) |
        Math.round((blueA * blueB) / 255)) >>>
      0
    );
  }
  static renderContainerToTexture(container, width, height, target) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.render == null) return null;
    let texture =
      target ??
      RenderTexture.create({ width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });
    applicationRenderer.render({ container, target: texture, clear: true });
    return texture;
  }
  static getUntrimmedTexture(texture) {
    if (texture == null) return null;
    let trim = texture.trim;
    if (
      trim == null ||
      (trim.x === 0 && trim.y === 0 && trim.width === texture.orig.width && trim.height === texture.orig.height)
    )
      return texture;
    let cached = this._untrimmedTextureCache.get(texture);
    if (cached != null) return cached;
    let width = Math.max(1, Math.round(texture.orig.width));
    let height = Math.max(1, Math.round(texture.orig.height));
    let container = new Container();
    let sprite = new Sprite(texture);
    sprite.position.set(Math.round(trim.x), Math.round(trim.y));
    container.addChild(sprite);
    let untrimmed = this.renderContainerToTexture(container, width, height);
    container.destroy({ children: true });
    if (untrimmed == null) return null;
    let source = untrimmed.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImageCache.buildTextureHitMask(texture);
    }
    this._untrimmedTextureCache.set(texture, untrimmed);
    texture.once("destroy", () => {
      this._untrimmedTextureCache.delete(texture);
      untrimmed.destroy(true);
    });
    return untrimmed;
  }
  static attachCompositeHitMask(texture, width, height, parts) {
    let source = texture.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImageCache.buildCompositeHitMask(width, height, parts);
    }
  }
  static buildCompositeHitMask(width, height, parts) {
    let pixelCount = Math.max(1, width) * Math.max(1, height);
    let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
    for (let part of parts) {
      let partWidth = Math.max(1, Math.round(part.width));
      let partHeight = Math.max(1, Math.round(part.height));
      for (let i = 0; i < partHeight; i++) {
        let y = part.y + i;
        if (!(y < 0 || y >= height))
          for (let j = 0; j < partWidth; j++) {
            let x = part.x + j;
            if (x < 0 || x >= width) continue;
            let sourceX = part.flipH ? partWidth - 1 - j : j;
            if (!AvatarImageCache.isTexturePixelOpaque(part.texture, sourceX, i)) continue;
            let index = x + y * width;
            let bit = index % 32;
            let word = (index / 32) | 0;
            uint32Array[word] |= 1 << bit;
          }
      }
    }
    return uint32Array;
  }
  static isTexturePixelOpaque(texture, x, y) {
    let source = texture.source;
    if (source == null) return false;
    let textureHitMask = AvatarImageCache.getTextureHitMask(texture);
    if (textureHitMask == null) return false;
    let frameX = x + texture.frame.x;
    let frameY = y + texture.frame.y;
    if (texture.trim != null) {
      frameX -= texture.trim.x;
      frameY -= texture.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let width = Math.max(1, Math.round((source.width ?? texture.width) * resolution));
    let pixelX = Math.round(frameX * resolution);
    let pixelY = Math.round(frameY * resolution);
    if (pixelX < 0 || pixelY < 0) return false;
    let index = pixelX + pixelY * width;
    let bit = index % 32;
    let word = (index / 32) | 0;
    return (textureHitMask[word] & (1 << bit)) !== 0;
  }
  static getTextureHitMask(texture) {
    let source = texture.source;
    return source == null
      ? null
      : (source.hitMask == null &&
          source._alphaHitMaskProvider != null &&
          (source.hitMask = source._alphaHitMaskProvider() ?? void 0),
        source.hitMask ?? null);
  }
  static buildTextureHitMask(texture) {
    let width = Math.max(1, Math.round(texture.orig.width));
    let height = Math.max(1, Math.round(texture.orig.height));
    let pixelCount = width * height;
    let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
    for (let i = 0; i < height; i++)
      for (let j = 0; j < width; j++) {
        if (!AvatarImageCache.isTexturePixelOpaque(texture, j, i)) continue;
        let index = j + i * width;
        let bit = index % 32;
        let word = (index / 32) | 0;
        uint32Array[word] |= 1 << bit;
      }
    return uint32Array;
  }
};
