var defaultSkew;
var defaultPivot;
var defaultScale;
var defaultOrigin;
var UPDATE_COLOR;
var UPDATE_BLEND;
var UPDATE_VISIBLE;
var Container;
var initContainer = __esm(() => {
  "use strict";

  initEventEmitter();
  initColor();
  initCullingMixin();
  initExtensions();
  initMatrix();
  initMathConst();
  initObservablePoint();
  initUid();
  initDeprecation();
  initWarn();
  initPoolGroup();
  initCacheAsTextureMixin();
  initChildrenHelperMixin();
  initCollectRenderablesMixin();
  initEffectsMixin();
  initFindMixin();
  initGetFastGlobalBoundsMixin();
  initGetGlobalMixin();
  initMeasureMixin();
  initOnRenderMixin();
  initSortMixin();
  initToLocalGlobalMixin();
  initRenderGroup();
  initAssignWithIgnore();
  defaultSkew = new ObservablePoint(null);
  defaultPivot = new ObservablePoint(null);
  defaultScale = new ObservablePoint(null, 1, 1);
  defaultOrigin = new ObservablePoint(null);
  UPDATE_COLOR = 1;
  UPDATE_BLEND = 2;
  UPDATE_VISIBLE = 4;
  Container = class Container extends EventEmitter {
    static {
      __name(this, "Container");
    }
    constructor(options = {}) {
      super();
      this.uid = uid("renderable");
      this._updateFlags = 15;
      this.renderGroup = null;
      this.parentRenderGroup = null;
      this.parentRenderGroupIndex = 0;
      this.didChange = false;
      this.didViewUpdate = false;
      this.relativeRenderGroupDepth = 0;
      this.children = [];
      this.parent = null;
      this.includeInBuild = true;
      this.measurable = true;
      this.isSimple = true;
      this.parentRenderLayer = null;
      this.updateTick = -1;
      this.localTransform = new Matrix();
      this.relativeGroupTransform = new Matrix();
      this.groupTransform = this.relativeGroupTransform;
      this.destroyed = false;
      this._position = new ObservablePoint(this, 0, 0);
      this._scale = defaultScale;
      this._pivot = defaultPivot;
      this._origin = defaultOrigin;
      this._skew = defaultSkew;
      this._cx = 1;
      this._sx = 0;
      this._cy = 0;
      this._sy = 1;
      this._rotation = 0;
      this.localColor = 16777215;
      this.localAlpha = 1;
      this.groupAlpha = 1;
      this.groupColor = 16777215;
      this.groupColorAlpha = 4294967295;
      this.localBlendMode = "inherit";
      this.groupBlendMode = "normal";
      this.localDisplayStatus = 7;
      this.globalDisplayStatus = 7;
      this._didContainerChangeTick = 0;
      this._didViewChangeTick = 0;
      this._didLocalTransformChangeId = -1;
      this.effects = [];
      assignWithIgnore(this, options, { children: true, parent: true, effects: true });
      options.children?.forEach((child) => this.addChild(child));
      options.parent?.addChild(this);
    }
    static mixin(mixin) {
      deprecation("8.8.0", "Container.mixin is deprecated, please use extensions.mixin instead.");
      extensions.mixin(Container, mixin);
    }
    set _didChangeId(id) {
      this._didViewChangeTick = (id >> 12) & 4095;
      this._didContainerChangeTick = id & 4095;
    }
    get _didChangeId() {
      return (this._didContainerChangeTick & 4095) | ((this._didViewChangeTick & 4095) << 12);
    }
    addChild(...children) {
      if (!this.allowChildren) {
        deprecation(v8_0_0, "addChild: Only Containers will be allowed to add children in v8.0.0");
      }
      if (children.length > 1) {
        for (let i = 0; i < children.length; i++) this.addChild(children[i]);
        return children[0];
      }
      let child = children[0];
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      return child.parent === this
        ? (this.children.splice(this.children.indexOf(child), 1),
          this.children.push(child),
          renderGroup && (renderGroup.structureDidChange = true),
          child)
        : (child.parent && child.parent.removeChild(child),
          this.children.push(child),
          this.sortableChildren && (this.sortDirty = true),
          (child.parent = this),
          (child.didChange = true),
          (child._updateFlags = 15),
          renderGroup && renderGroup.addChild(child),
          this.emit("childAdded", child, this, this.children.length - 1),
          child.emit("added", this),
          this._didViewChangeTick++,
          child._zIndex !== 0 && child.depthOfChildModified(),
          child);
    }
    removeChild(...children) {
      if (children.length > 1) {
        for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
        return children[0];
      }
      let child = children[0];
      let index = this.children.indexOf(child);
      if (index > -1) {
        this._didViewChangeTick++;
        this.children.splice(index, 1);
        if (this.renderGroup) {
          this.renderGroup.removeChild(child);
        } else {
          if (this.parentRenderGroup) {
            this.parentRenderGroup.removeChild(child);
          }
        }
        if (child.parentRenderLayer) {
          child.parentRenderLayer.detach(child);
        }
        child.parent = null;
        this.emit("childRemoved", child, this, index);
        child.emit("removed", this);
      }
      return child;
    }
    _onUpdate(point) {
      if (point && point === this._skew) {
        this._updateSkew();
      }
      this._didContainerChangeTick++;
      !this.didChange &&
        ((this.didChange = true), this.parentRenderGroup && this.parentRenderGroup.onChildUpdate(this));
    }
    set isRenderGroup(value) {
      if (!!this.renderGroup !== value) {
        if (value) {
          this.enableRenderGroup();
        } else {
          this.disableRenderGroup();
        }
      }
    }
    get isRenderGroup() {
      return !!this.renderGroup;
    }
    enableRenderGroup() {
      if (this.renderGroup) return;
      let parentRenderGroup = this.parentRenderGroup;
      parentRenderGroup?.removeChild(this);
      this.renderGroup = BigPool.get(RenderGroup, this);
      this.groupTransform = Matrix.IDENTITY;
      parentRenderGroup?.addChild(this);
      this._updateIsSimple();
    }
    disableRenderGroup() {
      if (!this.renderGroup) return;
      let parentRenderGroup = this.parentRenderGroup;
      parentRenderGroup?.removeChild(this);
      BigPool.return(this.renderGroup);
      this.renderGroup = null;
      this.groupTransform = this.relativeGroupTransform;
      parentRenderGroup?.addChild(this);
      this._updateIsSimple();
    }
    _updateIsSimple() {
      this.isSimple = !this.renderGroup && this.effects.length === 0;
    }
    get worldTransform() {
      if (!this._worldTransform) {
        this._worldTransform = new Matrix();
      }
      if (this.renderGroup) {
        this._worldTransform.copyFrom(this.renderGroup.worldTransform);
      } else {
        if (this.parentRenderGroup) {
          this._worldTransform.appendFrom(this.relativeGroupTransform, this.parentRenderGroup.worldTransform);
        }
      }
      return this._worldTransform;
    }
    get x() {
      return this._position.x;
    }
    set x(x) {
      this._position.x = x;
    }
    get y() {
      return this._position.y;
    }
    set y(y) {
      this._position.y = y;
    }
    get position() {
      return this._position;
    }
    set position(value) {
      this._position.copyFrom(value);
    }
    get rotation() {
      return this._rotation;
    }
    set rotation(rotation) {
      if (this._rotation !== rotation) {
        this._rotation = rotation;
        this._onUpdate(this._skew);
      }
    }
    get angle() {
      return this.rotation * RAD_TO_DEG;
    }
    set angle(degrees) {
      this.rotation = degrees * DEG_TO_RAD;
    }
    get pivot() {
      if (this._pivot === defaultPivot) {
        this._pivot = new ObservablePoint(this, 0, 0);
      }
      return this._pivot;
    }
    set pivot(value) {
      if (this._pivot === defaultPivot) {
        this._pivot = new ObservablePoint(this, 0, 0);
        if (this._origin !== defaultOrigin) {
          warn(
            "Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.",
          );
        }
      }
      if (typeof value == "number") {
        this._pivot.set(value);
      } else {
        this._pivot.copyFrom(value);
      }
    }
    get skew() {
      if (this._skew === defaultSkew) {
        this._skew = new ObservablePoint(this, 0, 0);
      }
      return this._skew;
    }
    set skew(value) {
      if (this._skew === defaultSkew) {
        this._skew = new ObservablePoint(this, 0, 0);
      }
      this._skew.copyFrom(value);
    }
    get scale() {
      if (this._scale === defaultScale) {
        this._scale = new ObservablePoint(this, 1, 1);
      }
      return this._scale;
    }
    set scale(value) {
      if (this._scale === defaultScale) {
        this._scale = new ObservablePoint(this, 0, 0);
      }
      if (typeof value == "string") {
        value = parseFloat(value);
      }
      if (typeof value == "number") {
        this._scale.set(value);
      } else {
        this._scale.copyFrom(value);
      }
    }
    get origin() {
      if (this._origin === defaultOrigin) {
        this._origin = new ObservablePoint(this, 0, 0);
      }
      return this._origin;
    }
    set origin(value) {
      if (this._origin === defaultOrigin) {
        this._origin = new ObservablePoint(this, 0, 0);
        if (this._pivot !== defaultPivot) {
          warn(
            "Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.",
          );
        }
      }
      if (typeof value == "number") {
        this._origin.set(value);
      } else {
        this._origin.copyFrom(value);
      }
    }
    get width() {
      return Math.abs(this.scale.x * this.getLocalBounds().width);
    }
    set width(value) {
      let width = this.getLocalBounds().width;
      this._setWidth(value, width);
    }
    get height() {
      return Math.abs(this.scale.y * this.getLocalBounds().height);
    }
    set height(value) {
      let height = this.getLocalBounds().height;
      this._setHeight(value, height);
    }
    getSize(out) {
      if (!out) {
        out = {};
      }
      let localBounds = this.getLocalBounds();
      out.width = Math.abs(this.scale.x * localBounds.width);
      out.height = Math.abs(this.scale.y * localBounds.height);
      return out;
    }
    setSize(width, height) {
      let localBounds = this.getLocalBounds();
      if (typeof width == "object") {
        height = width.height ?? width.width;
        width = width.width;
      } else {
        height ?? (height = width);
      }
      if (width !== void 0) {
        this._setWidth(width, localBounds.width);
      }
      if (height !== void 0) {
        this._setHeight(height, localBounds.height);
      }
    }
    _updateSkew() {
      let rotation = this._rotation;
      let skew = this._skew;
      this._cx = Math.cos(rotation + skew._y);
      this._sx = Math.sin(rotation + skew._y);
      this._cy = -Math.sin(rotation - skew._x);
      this._sy = Math.cos(rotation - skew._x);
    }
    updateTransform(updates) {
      this.position.set(
        typeof updates.x == "number" ? updates.x : this.position.x,
        typeof updates.y == "number" ? updates.y : this.position.y,
      );
      this.scale.set(
        typeof updates.scaleX == "number" ? updates.scaleX : this.scale.x,
        typeof updates.scaleY == "number" ? updates.scaleY : this.scale.y,
      );
      this.rotation = typeof updates.rotation == "number" ? updates.rotation : this.rotation;
      this.skew.set(
        typeof updates.skewX == "number" ? updates.skewX : this.skew.x,
        typeof updates.skewY == "number" ? updates.skewY : this.skew.y,
      );
      this.pivot.set(
        typeof updates.pivotX == "number" ? updates.pivotX : this.pivot.x,
        typeof updates.pivotY == "number" ? updates.pivotY : this.pivot.y,
      );
      this.origin.set(
        typeof updates.originX == "number" ? updates.originX : this.origin.x,
        typeof updates.originY == "number" ? updates.originY : this.origin.y,
      );
      return this;
    }
    setFromMatrix(matrix) {
      matrix.decompose(this);
    }
    updateLocalTransform() {
      let didContainerChangeTick = this._didContainerChangeTick;
      if (this._didLocalTransformChangeId === didContainerChangeTick) return;
      this._didLocalTransformChangeId = didContainerChangeTick;
      let localTransform = this.localTransform;
      let scale = this._scale;
      let pivot = this._pivot;
      let origin = this._origin;
      let position = this._position;
      let scaleX = scale._x;
      let scaleY = scale._y;
      let pivotX = pivot._x;
      let pivotY = pivot._y;
      let negOriginX = -origin._x;
      let negOriginY = -origin._y;
      localTransform.a = this._cx * scaleX;
      localTransform.b = this._sx * scaleX;
      localTransform.c = this._cy * scaleY;
      localTransform.d = this._sy * scaleY;
      localTransform.tx =
        position._x -
        (pivotX * localTransform.a + pivotY * localTransform.c) +
        (negOriginX * localTransform.a + negOriginY * localTransform.c) -
        negOriginX;
      localTransform.ty =
        position._y -
        (pivotX * localTransform.b + pivotY * localTransform.d) +
        (negOriginX * localTransform.b + negOriginY * localTransform.d) -
        negOriginY;
    }
    set alpha(localAlpha) {
      if (localAlpha !== this.localAlpha) {
        this.localAlpha = localAlpha;
        this._updateFlags |= UPDATE_COLOR;
        this._onUpdate();
      }
    }
    get alpha() {
      return this.localAlpha;
    }
    set tint(value) {
      let bgrColor =
        typeof value == "number" ? bgr2rgb(value) : ColorClass.shared.setValue(value ?? 16777215).toBgrNumber();
      if (bgrColor !== this.localColor) {
        this.localColor = bgrColor;
        this._updateFlags |= UPDATE_COLOR;
        this._onUpdate();
      }
    }
    get tint() {
      return bgr2rgb(this.localColor);
    }
    set blendMode(localBlendMode) {
      if (this.localBlendMode !== localBlendMode) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_BLEND;
        this.localBlendMode = localBlendMode;
        this._onUpdate();
      }
    }
    get blendMode() {
      return this.localBlendMode;
    }
    get visible() {
      return !!(this.localDisplayStatus & 2);
    }
    set visible(value) {
      let status = value ? 2 : 0;
      if ((this.localDisplayStatus & 2) !== status) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 2;
        this._onUpdate();
        this.emit("visibleChanged", value);
      }
    }
    get culled() {
      return !(this.localDisplayStatus & 4);
    }
    set culled(value) {
      let status = value ? 0 : 4;
      if ((this.localDisplayStatus & 4) !== status) {
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 4;
        this._onUpdate();
      }
    }
    get renderable() {
      return !!(this.localDisplayStatus & 1);
    }
    set renderable(value) {
      let status = value ? 1 : 0;
      if ((this.localDisplayStatus & 1) !== status) {
        this._updateFlags |= UPDATE_VISIBLE;
        this.localDisplayStatus ^= 1;
        if (this.parentRenderGroup) {
          this.parentRenderGroup.structureDidChange = true;
        }
        this._onUpdate();
      }
    }
    get isRenderable() {
      return this.localDisplayStatus === 7 && this.groupAlpha > 0;
    }
    destroy(options = false) {
      if (this.destroyed) return;
      this.destroyed = true;
      let removedChildren;
      if (this.children.length) {
        removedChildren = this.removeChildren(0, this.children.length);
      }
      this.removeFromParent();
      this.parent = null;
      this._maskEffect = null;
      this._filterEffect = null;
      this.effects = null;
      this._position = null;
      this._scale = null;
      this._pivot = null;
      this._origin = null;
      this._skew = null;
      this.emit("destroyed", this);
      this.removeAllListeners();
      if ((typeof options == "boolean" ? options : options?.children) && removedChildren)
        for (let i = 0; i < removedChildren.length; ++i) removedChildren[i].destroy(options);
      this.renderGroup?.destroy();
      this.renderGroup = null;
    }
  };
  extensions.mixin(
    Container,
    childrenHelperMixin,
    getFastGlobalBoundsMixin,
    toLocalGlobalMixin,
    onRenderMixin,
    measureMixin,
    effectsMixin,
    findMixin,
    sortMixin,
    cullingMixin,
    cacheAsTextureMixin,
    getGlobalMixin,
    collectRenderablesMixin,
  );
});
