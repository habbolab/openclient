var GZheaderExport = GZheader;
var inflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: ipt,
  Z_FINISH: apt,
  Z_OK: jee,
  Z_STREAM_END: Sze,
  Z_NEED_DICT: Pze,
  Z_STREAM_ERROR: npt,
  Z_DATA_ERROR: mot,
  Z_MEM_ERROR: spt,
} = pakoZlibConstants;
function PakoInflateStream(i) {
  this.options = pakoCommon.assign({ chunkSize: 1024 * 64, windowBits: 15, to: "" }, i || {});
  let e = this.options;
  if (e.raw && e.windowBits >= 0 && e.windowBits < 16) {
    e.windowBits = -e.windowBits;
    if (e.windowBits === 0) {
      e.windowBits = -15;
    }
  }
  if (e.windowBits >= 0 && e.windowBits < 16 && !(i && i.windowBits)) {
    e.windowBits += 32;
  }
  if (e.windowBits > 15 && e.windowBits < 48 && (e.windowBits & 15) === 0) {
    e.windowBits |= 15;
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let t = inflate_1.inflateInit2(this.strm, e.windowBits);
  if (t !== jee) throw new Error(messages[t]);
  this.header = new GZheaderExport();
  inflate_1.inflateGetHeader(this.strm, this.header);
  if (
    e.dictionary &&
    (typeof e.dictionary == "string"
      ? (e.dictionary = pakoStrings.string2buf(e.dictionary))
      : inflateObjectToString.call(e.dictionary) === "[object ArrayBuffer]" &&
        (e.dictionary = new Uint8Array(e.dictionary)),
    e.raw && ((t = inflate_1.inflateSetDictionary(this.strm, e.dictionary)), t !== jee))
  )
    throw new Error(messages[t]);
}
__name(PakoInflateStream, "Inflate$1");
PakoInflateStream.prototype.push = function (i, e) {
  let t = this.strm;
  let r = this.options.chunkSize;
  let a = this.options.dictionary;
  let s;
  let o;
  let d;
  if (this.ended) return false;
  for (
    e === ~~e ? (o = e) : (o = e === true ? apt : ipt),
      inflateObjectToString.call(i) === "[object ArrayBuffer]" ? (t.input = new Uint8Array(i)) : (t.input = i),
      t.next_in = 0,
      t.avail_in = t.input.length;
    ;
  ) {
    for (
      t.avail_out === 0 && ((t.output = new Uint8Array(r)), (t.next_out = 0), (t.avail_out = r)),
        s = inflate_1.inflate(t, o),
        s === Pze &&
          a &&
          ((s = inflate_1.inflateSetDictionary(t, a)),
          s === jee ? (s = inflate_1.inflate(t, o)) : s === mot && (s = Pze));
      t.avail_in > 0 && s === Sze && t.state.wrap > 0 && i[t.next_in] !== 0;
    ) {
      inflate_1.inflateReset(t);
      s = inflate_1.inflate(t, o);
    }
    switch (s) {
      case npt:
      case mot:
      case Pze:
      case spt:
        this.onEnd(s);
        this.ended = true;
        return false;
    }
    d = t.avail_out;
    if (t.next_out && (t.avail_out === 0 || s === Sze))
      if (this.options.to === "string") {
        let c = pakoStrings.utf8border(t.output, t.next_out);
        let f = t.next_out - c;
        let l = pakoStrings.buf2string(t.output, c);
        t.next_out = f;
        t.avail_out = r - f;
        if (f) {
          t.output.set(t.output.subarray(c, c + f), 0);
        }
        this.onData(l);
      } else this.onData(t.output.length === t.next_out ? t.output : t.output.subarray(0, t.next_out));
    if (!(s === jee && d === 0)) {
      if (s === Sze) {
        s = inflate_1.inflateEnd(this.strm);
        this.onEnd(s);
        this.ended = true;
        return true;
      }
      if (t.avail_in === 0) break;
    }
  }
  return true;
};
PakoInflateStream.prototype.onData = function (i) {
  this.chunks.push(i);
};
PakoInflateStream.prototype.onEnd = function (i) {
  if (i === jee) {
    if (this.options.to === "string") {
      this.result = this.chunks.join("");
    } else {
      this.result = pakoCommon.flattenChunks(this.chunks);
    }
  }
  this.chunks = [];
  this.err = i;
  this.msg = this.strm.msg;
};
function pakoInflateBuffer(i, e) {
  let t = new PakoInflateStream(e);
  t.push(i);
  if (t.err) throw t.msg || messages[t.err];
  return t.result;
}
__name(pakoInflateBuffer, "inflate$1");
function pakoInflateRaw(i, e) {
  e = e || {};
  e.raw = true;
  return pakoInflateBuffer(i, e);
}
__name(pakoInflateRaw, "inflateRaw$1");
