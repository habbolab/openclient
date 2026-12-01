var zstream = ZStream;
var deflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: s6t,
  Z_SYNC_FLUSH: o6t,
  Z_FULL_FLUSH: d6t,
  Z_FINISH: c6t,
  Z_OK: yde,
  Z_STREAM_END: f6t,
  Z_DEFAULT_COMPRESSION: l6t,
  Z_DEFAULT_STRATEGY: b6t,
  Z_DEFLATED: _6t,
} = pakoZlibConstants;
function PakoDeflate(i) {
  this.options = pakoCommon.assign(
    { level: l6t, method: _6t, chunkSize: 16384, windowBits: 15, memLevel: 8, strategy: b6t },
    i || {},
  );
  let e = this.options;
  if (e.raw && e.windowBits > 0) {
    e.windowBits = -e.windowBits;
  } else {
    if (e.gzip && e.windowBits > 0 && e.windowBits < 16) {
      e.windowBits += 16;
    }
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let t = ___J.deflateInit2(this.strm, e.level, e.method, e.windowBits, e.memLevel, e.strategy);
  if (t !== yde) throw new Error(messages[t]);
  if (e.header) {
    ___J.deflateSetHeader(this.strm, e.header);
  }
  if (e.dictionary) {
    let r;
    if (typeof e.dictionary == "string") {
      r = pakoStrings.string2buf(e.dictionary);
    } else {
      if (deflateObjectToString.call(e.dictionary) === "[object ArrayBuffer]") {
        r = new Uint8Array(e.dictionary);
      } else {
        r = e.dictionary;
      }
    }
    t = ___J.deflateSetDictionary(this.strm, r);
    if (t !== yde) throw new Error(messages[t]);
    this._dict_set = true;
  }
}
__name(PakoDeflate, "Deflate$1");
PakoDeflate.prototype.push = function (i, e) {
  let t = this.strm;
  let r = this.options.chunkSize;
  let a;
  let s;
  if (this.ended) return false;
  for (
    e === ~~e ? (s = e) : (s = e === true ? c6t : s6t),
      typeof i == "string"
        ? (t.input = pakoStrings.string2buf(i))
        : deflateObjectToString.call(i) === "[object ArrayBuffer]"
          ? (t.input = new Uint8Array(i))
          : (t.input = i),
      t.next_in = 0,
      t.avail_in = t.input.length;
    ;
  ) {
    if (t.avail_out === 0) {
      t.output = new Uint8Array(r);
      t.next_out = 0;
      t.avail_out = r;
    }
    if ((s === o6t || s === d6t) && t.avail_out <= 6) {
      this.onData(t.output.subarray(0, t.next_out));
      t.avail_out = 0;
      continue;
    }
    a = ___J.deflate(t, s);
    if (a === f6t) {
      if (t.next_out > 0) {
        this.onData(t.output.subarray(0, t.next_out));
      }
      a = ___J.deflateEnd(this.strm);
      this.onEnd(a);
      this.ended = true;
      return a === yde;
    }
    if (t.avail_out === 0) {
      this.onData(t.output);
      continue;
    }
    if (s > 0 && t.next_out > 0) {
      this.onData(t.output.subarray(0, t.next_out));
      t.avail_out = 0;
      continue;
    }
    if (t.avail_in === 0) break;
  }
  return true;
};
PakoDeflate.prototype.onData = function (i) {
  this.chunks.push(i);
};
PakoDeflate.prototype.onEnd = function (i) {
  if (i === yde) {
    this.result = pakoCommon.flattenChunks(this.chunks);
  }
  this.chunks = [];
  this.err = i;
  this.msg = this.strm.msg;
};
function pakoDeflateBuffer(i, e) {
  let t = new PakoDeflate(e);
  t.push(i, true);
  if (t.err) throw t.msg || messages[t.err];
  return t.result;
}
__name(pakoDeflateBuffer, "deflate$1");
function pakoDeflateRaw(i, e) {
  e = e || {};
  e.raw = true;
  return pakoDeflateBuffer(i, e);
}
__name(pakoDeflateRaw, "deflateRaw$1");
function pakoGzip(i, e) {
  e = e || {};
  e.gzip = true;
  return pakoDeflateBuffer(i, e);
}
__name(pakoGzip, "gzip$1");
