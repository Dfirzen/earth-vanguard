const PRESETS = {
  forest: { palette:['#040714','#081a20','#03100d'], terrain:['#07150f','#0d2418','#142f20'], accent:'#37a866', distant:'canopy', landmarks:['river','watchtower'], particle:'#6ee7a8', direction:1, speed:[18,62,122] },
  road: { palette:['#07101a','#10231e','#050b0a'], terrain:['#102718','#173522','#1f2933'], accent:'#ffd166', distant:'canopy', landmarks:['bridge'], particle:'#8bd3a8', direction:1, speed:[20,76,138] },
  mountain: { palette:['#090d16','#17243a','#090d16'], terrain:['#202936','#34404f','#d9e3ea'], accent:'#ffffff', distant:'peaks', landmarks:['ridge'], particle:'#ffffff', direction:1, speed:[16,64,126] },
  dam: { palette:['#041122','#08334c','#020d1c'], terrain:['#0c2461','#006266','#59636b'], accent:'#70d6ff', distant:'water', landmarks:['dam'], particle:'#70a1ff', direction:1, speed:[14,68,130] },
  city: { palette:['#050711','#0b1026','#03050c'], terrain:['#10172a','#1c2941','#29354b'], accent:'#ffb703', distant:'skyline', landmarks:['avenue'], particle:'#8fa3c7', direction:1, speed:[18,70,132] },
  ruins: { palette:['#150303','#240707','#0d0202'], terrain:['#120505','#2c0a0a','#593030'], accent:'#ff5533', distant:'ruins', landmarks:['crater'], particle:'#ff793f', direction:-1, speed:[17,68,128] },
  military: { palette:['#0a0d13','#161c24','#06080d'], terrain:['#1e272e','#2f3640','#3f4a51'], accent:'#f1c40f', distant:'hangars', landmarks:['runway'], particle:'#aab7a5', direction:1, speed:[20,74,136] },
  alien_complex: { palette:['#12001c','#220038','#0b0012'], terrain:['#0f0019','#1a0029','#301934'], accent:'#ea80fc', distant:'alien', landmarks:['veins'], particle:'#ea80fc', direction:1, speed:[22,78,142] },
  alien_base: { palette:['#001410','#002922','#000d0a'], terrain:['#020e0c','#051d18','#004d40'], accent:'#00e676', distant:'alien', landmarks:['portals'], particle:'#69f0ae', direction:1, speed:[24,82,148] },
  alien_fortress: { palette:['#1a001a','#330033','#0f000f'], terrain:['#12001c','#26003b','#4a0072'], accent:'#ff2b8a', distant:'fortress', landmarks:['core'], particle:'#ff80d5', direction:1, speed:[26,88,156] }
};

export function getBackgroundPreset(id) {
  return PRESETS[id] || PRESETS.forest;
}

export function getBackgroundPresetIds() {
  return Object.keys(PRESETS);
}
