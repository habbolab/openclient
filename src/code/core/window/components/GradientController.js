var GradientController = class GradientController extends WindowController {
  static {
    __name(this, "GradientController");
  }
  static MODE_LINEAR = "linear";
  static MODE_RADIAL = "radial";
  static DIRECTION_UP_LEFT = "up_left";
  static DIRECTION_UP_RIGHT = "up_right";
  static DIRECTION_DOWN_LEFT = "down_left";
  static DIRECTION_DOWN_RIGHT = "down_right";
  static MODES = [GradientController.MODE_LINEAR, GradientController.MODE_RADIAL];
  static DIRECTIONS = [
    Direction.UP,
    Direction.DOWN,
    Direction.LEFT,
    Direction.RIGHT,
    GradientController.DIRECTION_UP_LEFT,
    GradientController.DIRECTION_UP_RIGHT,
    GradientController.DIRECTION_DOWN_LEFT,
    GradientController.DIRECTION_DOWN_RIGHT,
  ];
  static DEFAULT_COLOR1 = 4294967295;
  static DEFAULT_COLOR2 = 4278190080;
  static DEFAULT_MODE = GradientController.MODE_LINEAR;
  static DEFAULT_DIRECTION = Direction.DOWN;
  _color1 = GradientController.DEFAULT_COLOR1;
  _color2 = GradientController.DEFAULT_COLOR2;
  _mode = GradientController.DEFAULT_MODE;
  _direction = GradientController.DEFAULT_DIRECTION;
  get color1() {
    return this._color1;
  }
  set color1(color1) {
    color1 >>>= 0;
    if (this._color1 !== color1) {
      this._color1 = color1;
      this.invalidate();
    }
  }
  get color2() {
    return this._color2;
  }
  set color2(color2) {
    color2 >>>= 0;
    if (this._color2 !== color2) {
      this._color2 = color2;
      this.invalidate();
    }
  }
  get mode() {
    return this._mode;
  }
  set mode(mode) {
    let normalizedMode = GradientController.normalizeMode(mode);
    if (this._mode !== normalizedMode) {
      this._mode = normalizedMode;
      this.invalidate();
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(direction) {
    let normalizedDirection = GradientController.normalizeDirection(direction);
    if (this._direction !== normalizedDirection) {
      this._direction = normalizedDirection;
      this.invalidate();
    }
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    this._color1 = GradientController.DEFAULT_COLOR1;
    this._color2 = GradientController.DEFAULT_COLOR2;
    this._mode = GradientController.DEFAULT_MODE;
    this._direction = GradientController.DEFAULT_DIRECTION;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  static normalizeMode(mode) {
    return mode === this.MODE_RADIAL ? this.MODE_RADIAL : this.MODE_LINEAR;
  }
  static normalizeDirection(direction) {
    return this.DIRECTIONS.includes(direction) ? direction : this.DEFAULT_DIRECTION;
  }
  get properties() {
    let properties = [...super.properties];
    properties.push(this.createProperty(PropertyKeys.GRADIENT_COLOR1, this._color1));
    properties.push(this.createProperty(PropertyKeys.GRADIENT_COLOR2, this._color2));
    properties.push(this.createProperty(PropertyKeys.GRADIENT_MODE, this._mode));
    properties.push(
      new PropertyStruct(
        PropertyKeys.DIRECTION,
        this._direction,
        PropertyStruct.STRING,
        this._direction !== GradientController.DEFAULT_DIRECTION,
        GradientController.DIRECTIONS,
      ),
    );
    return properties;
  }
  set properties(properties) {
    let changed = false;
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.GRADIENT_COLOR1: {
          let color1 = Number(property.value) >>> 0;
          if (this._color1 !== color1) {
            this._color1 = color1;
            changed = true;
          }
          break;
        }
        case PropertyKeys.GRADIENT_COLOR2: {
          let color2 = Number(property.value) >>> 0;
          if (this._color2 !== color2) {
            this._color2 = color2;
            changed = true;
          }
          break;
        }
        case PropertyKeys.GRADIENT_MODE: {
          let mode = GradientController.normalizeMode(String(property.value));
          if (this._mode !== mode) {
            this._mode = mode;
            changed = true;
          }
          break;
        }
        case PropertyKeys.DIRECTION: {
          let direction = GradientController.normalizeDirection(String(property.value));
          if (this._direction !== direction) {
            this._direction = direction;
            changed = true;
          }
          break;
        }
      }
    if (changed) {
      this.invalidate();
    }
    super.properties = properties;
  }
};
