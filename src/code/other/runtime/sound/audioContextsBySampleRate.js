var audioContextsBySampleRate = new Map();
var workletModulesByContext = new WeakMap();
var defaultSampleRate = 44100;
var offlineAudioContext;
function getOfflineAudioContext() {
  return typeof OfflineAudioContext > "u"
    ? null
    : (offlineAudioContext ??= new OfflineAudioContext(1, 1, defaultSampleRate));
}
__name(getOfflineAudioContext, "getOfflineAudioContext");
