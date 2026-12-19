var zstream = ZStream;
var deflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: ngt,
  Z_SYNC_FLUSH: sgt,
  Z_FULL_FLUSH: ogt,
  Z_FINISH: dgt,
  Z_OK: $ce,
  Z_STREAM_END: cgt,
  Z_DEFAULT_COMPRESSION: fgt,
  Z_DEFAULT_STRATEGY: lgt,
  Z_DEFLATED: bgt,
} = pakoZlibConstants;
function PakoDeflate(i) {
  this.options = pakoCommon.assign(
    { level: fgt, method: bgt, chunkSize: 16384, windowBits: 15, memLevel: 8, strategy: lgt },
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
  if (t !== $ce) throw new Error(messages[t]);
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
    if (t !== $ce) throw new Error(messages[t]);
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
    e === ~~e ? (s = e) : (s = e === true ? dgt : ngt),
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
    if ((s === sgt || s === ogt) && t.avail_out <= 6) {
      this.onData(t.output.subarray(0, t.next_out));
      t.avail_out = 0;
      continue;
    }
    a = ___J.deflate(t, s);
    if (a === cgt) {
      if (t.next_out > 0) {
        this.onData(t.output.subarray(0, t.next_out));
      }
      a = ___J.deflateEnd(this.strm);
      this.onEnd(a);
      this.ended = true;
      return a === $ce;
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
  if (i === $ce) {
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
