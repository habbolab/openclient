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
  set mode(e) {
    let t = GradientController.normalizeMode(e);
    if (this._mode !== t) {
      this._mode = t;
      this.invalidate();
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(e) {
    let t = GradientController.normalizeDirection(e);
    if (this._direction !== t) {
      this._direction = t;
      this.invalidate();
    }
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    this._color1 = GradientController.DEFAULT_COLOR1;
    this._color2 = GradientController.DEFAULT_COLOR2;
    this._mode = GradientController.DEFAULT_MODE;
    this._direction = GradientController.DEFAULT_DIRECTION;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  static normalizeMode(e) {
    return e === this.MODE_RADIAL ? this.MODE_RADIAL : this.MODE_LINEAR;
  }
  static normalizeDirection(e) {
    return this.DIRECTIONS.includes(e) ? e : this.DEFAULT_DIRECTION;
  }
  get properties() {
    let e = [...super.properties];
    e.push(this.createProperty(PropertyKeys.GRADIENT_COLOR1, this._color1));
    e.push(this.createProperty(PropertyKeys.GRADIENT_COLOR2, this._color2));
    e.push(this.createProperty(PropertyKeys.GRADIENT_MODE, this._mode));
    e.push(
      new PropertyStruct(
        PropertyKeys.DIRECTION,
        this._direction,
        PropertyStruct.STRING,
        this._direction !== GradientController.DEFAULT_DIRECTION,
        GradientController.DIRECTIONS,
      ),
    );
    return e;
  }
  set properties(e) {
    let t = false;
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.GRADIENT_COLOR1: {
          let a = Number(r.value) >>> 0;
          if (this._color1 !== a) {
            this._color1 = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.GRADIENT_COLOR2: {
          let a = Number(r.value) >>> 0;
          if (this._color2 !== a) {
            this._color2 = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.GRADIENT_MODE: {
          let a = GradientController.normalizeMode(String(r.value));
          if (this._mode !== a) {
            this._mode = a;
            t = true;
          }
          break;
        }
        case PropertyKeys.DIRECTION: {
          let a = GradientController.normalizeDirection(String(r.value));
          if (this._direction !== a) {
            this._direction = a;
            t = true;
          }
          break;
        }
      }
    if (t) {
      this.invalidate();
    }
    super.properties = e;
  }
};
