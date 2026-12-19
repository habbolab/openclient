function _ia0569dea0b6868(i, e) {
  return new Promise((t, r) => {
    let a = new URLLoader();
    a.addEventListener(IOErrorEvent.IO_ERROR, r);
    a.addEventListener(FlashEvent.COMPLETE, () => {
      try {
        e?.throwIfAborted();
        t(_i63b19932b8b388(String(a.data ?? "").trim()));
      } catch (s) {
        r(s);
      }
    });
    a.load(new URLRequest(i), e);
  });
}
__name(_ia0569dea0b6868, "_ia0569dea0b6868");
