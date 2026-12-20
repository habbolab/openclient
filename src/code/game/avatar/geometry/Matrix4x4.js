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
  vectorMultiplication(vector3D) {
    let t = vector3D.x * this._data[0] + vector3D.y * this._data[3] + vector3D.z * this._data[6];
    let r = vector3D.x * this._data[1] + vector3D.y * this._data[4] + vector3D.z * this._data[7];
    let a = vector3D.x * this._data[2] + vector3D.y * this._data[5] + vector3D.z * this._data[8];
    return new Vector3D(t, r, a);
  }
  multiply(matrix4x4) {
    let t = this._data[0] * matrix4x4.data[0] + this._data[1] * matrix4x4.data[3] + this._data[2] * matrix4x4.data[6];
    let r = this._data[0] * matrix4x4.data[1] + this._data[1] * matrix4x4.data[4] + this._data[2] * matrix4x4.data[7];
    let a = this._data[0] * matrix4x4.data[2] + this._data[1] * matrix4x4.data[5] + this._data[2] * matrix4x4.data[8];
    let s = this._data[3] * matrix4x4.data[0] + this._data[4] * matrix4x4.data[3] + this._data[5] * matrix4x4.data[6];
    let o = this._data[3] * matrix4x4.data[1] + this._data[4] * matrix4x4.data[4] + this._data[5] * matrix4x4.data[7];
    let d = this._data[3] * matrix4x4.data[2] + this._data[4] * matrix4x4.data[5] + this._data[5] * matrix4x4.data[8];
    let c = this._data[6] * matrix4x4.data[0] + this._data[7] * matrix4x4.data[3] + this._data[8] * matrix4x4.data[6];
    let f = this._data[6] * matrix4x4.data[1] + this._data[7] * matrix4x4.data[4] + this._data[8] * matrix4x4.data[7];
    let l = this._data[6] * matrix4x4.data[2] + this._data[7] * matrix4x4.data[5] + this._data[8] * matrix4x4.data[8];
    return new Matrix4x4(t, r, a, s, o, d, c, f, l);
  }
  scalarMultiply(e) {
    for (let i = 0; i < this._data.length; i++) this._data[i] *= e;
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
  equals(matrix4x4) {
    return this._data.every((t, r) => t === matrix4x4.data[r]);
  }
  get data() {
    return this._data;
  }
};
