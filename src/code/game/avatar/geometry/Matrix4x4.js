var Matrix4x4 = class Matrix4x4 {
  static {
    __name(this, "Matrix4x4");
  }
  static IDENTITY = new Matrix4x4(1, 0, 0, 0, 1, 0, 0, 0, 1);
  _data;
  constructor(e = 0, t = 0, r = 0, a = 0, s = 0, o = 0, d = 0, c = 0, f = 0) {
    this._data = [e, t, r, a, s, o, d, c, f];
  }
  identity() {
    this._data = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    return this;
  }
  static getXRotationMatrix(e) {
    let t = (e * Math.PI) / 180;
    let r = Math.cos(t);
    let a = Math.sin(t);
    return new Matrix4x4(1, 0, 0, 0, r, -a, 0, a, r);
  }
  static getYRotationMatrix(e) {
    let t = (e * Math.PI) / 180;
    let r = Math.cos(t);
    let a = Math.sin(t);
    return new Matrix4x4(r, 0, a, 0, 1, 0, -a, 0, r);
  }
  static getZRotationMatrix(e) {
    let t = (e * Math.PI) / 180;
    let r = Math.cos(t);
    let a = Math.sin(t);
    return new Matrix4x4(r, -a, 0, a, r, 0, 0, 0, 1);
  }
  vectorMultiplication(e) {
    let t = e.x * this._data[0] + e.y * this._data[3] + e.z * this._data[6];
    let r = e.x * this._data[1] + e.y * this._data[4] + e.z * this._data[7];
    let a = e.x * this._data[2] + e.y * this._data[5] + e.z * this._data[8];
    return new Vector3D(t, r, a);
  }
  multiply(e) {
    let t = this._data[0] * e.data[0] + this._data[1] * e.data[3] + this._data[2] * e.data[6];
    let r = this._data[0] * e.data[1] + this._data[1] * e.data[4] + this._data[2] * e.data[7];
    let a = this._data[0] * e.data[2] + this._data[1] * e.data[5] + this._data[2] * e.data[8];
    let s = this._data[3] * e.data[0] + this._data[4] * e.data[3] + this._data[5] * e.data[6];
    let o = this._data[3] * e.data[1] + this._data[4] * e.data[4] + this._data[5] * e.data[7];
    let d = this._data[3] * e.data[2] + this._data[4] * e.data[5] + this._data[5] * e.data[8];
    let c = this._data[6] * e.data[0] + this._data[7] * e.data[3] + this._data[8] * e.data[6];
    let f = this._data[6] * e.data[1] + this._data[7] * e.data[4] + this._data[8] * e.data[7];
    let l = this._data[6] * e.data[2] + this._data[7] * e.data[5] + this._data[8] * e.data[8];
    return new Matrix4x4(t, r, a, s, o, d, c, f, l);
  }
  scalarMultiply(e) {
    for (let t = 0; t < this._data.length; t++) this._data[t] *= e;
  }
  rotateX(e) {
    return Matrix4x4.getXRotationMatrix(e).multiply(this);
  }
  rotateY(e) {
    return Matrix4x4.getYRotationMatrix(e).multiply(this);
  }
  rotateZ(e) {
    return Matrix4x4.getZRotationMatrix(e).multiply(this);
  }
  skew() {}
  transpose() {
    return new Matrix4x4(
      this._data[0],
      this._data[3],
      this._data[6],
      this._data[1],
      this._data[4],
      this._data[7],
      this._data[2],
      this._data[5],
      this._data[8],
    );
  }
  equals(e) {
    return this._data.every((t, r) => t === e.data[r]);
  }
  get data() {
    return this._data;
  }
};
