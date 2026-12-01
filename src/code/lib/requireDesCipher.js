var requireDesCipher = __commonJS((FDi, Act) => {
  "use strict";

  var Wct = requireMinimalisticAssert();
  var Rgt = requireInherits();
  var dc = requireDesUtils();
  var Bct = requireCipher();
  function kgt() {
    this.tmp = new Array(2);
    this.keys = null;
  }
  __name(kgt, "DESState");
  function c2(i) {
    Bct.call(this, i);
    var e = new kgt();
    this._desState = e;
    this.deriveKeys(e, i.key);
  }
  __name(c2, "DES");
  Rgt(c2, Bct);
  Act.exports = c2;
  c2.create = __name(function (e) {
    return new c2(e);
  }, "create");
  var Sgt = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
  c2.prototype.deriveKeys = __name(function (e, t) {
    e.keys = new Array(32);
    Wct.equal(t.length, this.blockSize, "Invalid key length");
    var r = dc.readUInt32BE(t, 0);
    var a = dc.readUInt32BE(t, 4);
    dc.pc1(r, a, e.tmp, 0);
    r = e.tmp[0];
    a = e.tmp[1];
    for (var s = 0; s < e.keys.length; s += 2) {
      var o = Sgt[s >>> 1];
      r = dc.r28shl(r, o);
      a = dc.r28shl(a, o);
      dc.pc2(r, a, e.keys, s);
    }
  }, "deriveKeys");
  c2.prototype._update = __name(function (e, t, r, a) {
    var s = this._desState;
    var o = dc.readUInt32BE(e, t);
    var d = dc.readUInt32BE(e, t + 4);
    dc.ip(o, d, s.tmp, 0);
    o = s.tmp[0];
    d = s.tmp[1];
    if (this.type === "encrypt") {
      this._encrypt(s, o, d, s.tmp, 0);
    } else {
      this._decrypt(s, o, d, s.tmp, 0);
    }
    o = s.tmp[0];
    d = s.tmp[1];
    dc.writeUInt32BE(r, o, a);
    dc.writeUInt32BE(r, d, a + 4);
  }, "_update");
  c2.prototype._pad = __name(function (e, t) {
    if (this.padding === false) return false;
    for (var r = e.length - t, a = t; a < e.length; a++) e[a] = r;
    return true;
  }, "_pad");
  c2.prototype._unpad = __name(function (e) {
    if (this.padding === false) return e;
    for (var t = e[e.length - 1], r = e.length - t; r < e.length; r++) Wct.equal(e[r], t);
    return e.slice(0, e.length - t);
  }, "_unpad");
  c2.prototype._encrypt = __name(function (e, t, r, a, s) {
    for (var o = t, d = r, c = 0; c < e.keys.length; c += 2) {
      var f = e.keys[c];
      var l = e.keys[c + 1];
      dc.expand(d, e.tmp, 0);
      f ^= e.tmp[0];
      l ^= e.tmp[1];
      var b = dc.substitute(f, l);
      var _ = dc.permute(b);
      var u = d;
      d = (o ^ _) >>> 0;
      o = u;
    }
    dc.rip(d, o, a, s);
  }, "_encrypt");
  c2.prototype._decrypt = __name(function (e, t, r, a, s) {
    for (var o = r, d = t, c = e.keys.length - 2; c >= 0; c -= 2) {
      var f = e.keys[c];
      var l = e.keys[c + 1];
      dc.expand(o, e.tmp, 0);
      f ^= e.tmp[0];
      l ^= e.tmp[1];
      var b = dc.substitute(f, l);
      var _ = dc.permute(b);
      var u = o;
      o = (d ^ _) >>> 0;
      d = u;
    }
    dc.rip(o, d, a, s);
  }, "_decrypt");
});
