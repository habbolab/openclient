var requireDesCipher = __commonJS((fVi, vbt) => {
  "use strict";

  var mbt = requireMinimalisticAssert();
  var Tyt = requireInherits();
  var mc = requireDesUtils();
  var gbt = requireCipher();
  function Ryt() {
    this.tmp = new Array(2);
    this.keys = null;
  }
  __name(Ryt, "DESState");
  function P4(i) {
    gbt.call(this, i);
    var ryt = new Ryt();
    this._desState = ryt;
    this.deriveKeys(ryt, i.key);
  }
  __name(P4, "DES");
  Tyt(P4, gbt);
  vbt.exports = P4;
  P4.create = __name(function (e) {
    return new P4(e);
  }, "create");
  var kyt = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
  P4.prototype.deriveKeys = __name(function (e, t) {
    e.keys = new Array(32);
    mbt.equal(t.length, this.blockSize, "Invalid key length");
    var r = mc.readUInt32BE(t, 0);
    var a = mc.readUInt32BE(t, 4);
    mc.pc1(r, a, e.tmp, 0);
    r = e.tmp[0];
    a = e.tmp[1];
    for (var i = 0; i < e.keys.length; i += 2) {
      var o = kyt[i >>> 1];
      r = mc.r28shl(r, o);
      a = mc.r28shl(a, o);
      mc.pc2(r, a, e.keys, i);
    }
  }, "deriveKeys");
  P4.prototype._update = __name(function (e, t, r, a) {
    var desState = this._desState;
    var o = mc.readUInt32BE(e, t);
    var d = mc.readUInt32BE(e, t + 4);
    mc.ip(o, d, desState.tmp, 0);
    o = desState.tmp[0];
    d = desState.tmp[1];
    if (this.type === "encrypt") {
      this._encrypt(desState, o, d, desState.tmp, 0);
    } else {
      this._decrypt(desState, o, d, desState.tmp, 0);
    }
    o = desState.tmp[0];
    d = desState.tmp[1];
    mc.writeUInt32BE(r, o, a);
    mc.writeUInt32BE(r, d, a + 4);
  }, "_update");
  P4.prototype._pad = __name(function (e, t) {
    if (this.padding === false) return false;
    for (var r = e.length - t, i = t; i < e.length; i++) e[i] = r;
    return true;
  }, "_pad");
  P4.prototype._unpad = __name(function (e) {
    if (this.padding === false) return e;
    for (var t = e[e.length - 1], i = e.length - t; i < e.length; i++) mbt.equal(e[i], t);
    return e.slice(0, e.length - t);
  }, "_unpad");
  P4.prototype._encrypt = __name(function (e, t, r, a, s) {
    for (var o = t, d = r, i = 0; i < e.keys.length; i += 2) {
      var f = e.keys[i];
      var l = e.keys[i + 1];
      mc.expand(d, e.tmp, 0);
      f ^= e.tmp[0];
      l ^= e.tmp[1];
      var b = mc.substitute(f, l);
      var _ = mc.permute(b);
      var u = d;
      d = (o ^ _) >>> 0;
      o = u;
    }
    mc.rip(d, o, a, s);
  }, "_encrypt");
  P4.prototype._decrypt = __name(function (e, t, r, a, s) {
    for (var o = r, d = t, i = e.keys.length - 2; i >= 0; i -= 2) {
      var f = e.keys[i];
      var l = e.keys[i + 1];
      mc.expand(o, e.tmp, 0);
      f ^= e.tmp[0];
      l ^= e.tmp[1];
      var b = mc.substitute(f, l);
      var _ = mc.permute(b);
      var u = o;
      o = (d ^ _) >>> 0;
      d = u;
    }
    mc.rip(o, d, a, s);
  }, "_decrypt");
});
