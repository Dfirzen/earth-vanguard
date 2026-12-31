class_name EVAudio
extends Node

## Audio: synthesized SFX + music hooks for the original Mureka tracks.
## Drop looping files at res://audio/menu.ogg, res://audio/forest.ogg and
## res://audio/boss.ogg (MP3 also accepted) and play_music() crossfades
## between them menu -> stage -> boss. Any missing track falls back to
## the synthesized placeholder loop, so the game never goes silent while
## tracks are still being generated. See docs/musica-mureka-prompts.md.

const SAMPLE_RATE := 22050

var _players: Array[AudioStreamPlayer] = []
var _next_player := 0
var _music_player: AudioStreamPlayer
var _music_player_b: AudioStreamPlayer
var _music_on_b := false
var _current_track := ""
var _file_streams: Dictionary = {}
var _streams: Dictionary = {}
var muted := false
var _last_shoot_ms := 0


func _ready() -> void:
	for i in 10:
		var p := AudioStreamPlayer.new()
		p.bus = "Master"
		add_child(p)
		_players.append(p)
	_music_player = AudioStreamPlayer.new()
	_music_player.volume_db = -17.0
	add_child(_music_player)
	_music_player_b = AudioStreamPlayer.new()
	_music_player_b.volume_db = -40.0
	add_child(_music_player_b)
	_build_streams()


func _wav(samples: PackedByteArray, loop: bool = false) -> AudioStreamWAV:
	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_8_BITS
	stream.mix_rate = SAMPLE_RATE
	stream.stereo = false
	stream.data = samples
	if loop:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = samples.size()
	return stream


func _tone(freq_from: float, freq_to: float, seconds: float, volume: float,
		square: bool = false, noise: float = 0.0) -> PackedByteArray:
	var count := int(seconds * SAMPLE_RATE)
	var data := PackedByteArray()
	data.resize(count)
	var phase := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 12345
	for i in count:
		var t := float(i) / float(count)
		var freq := lerpf(freq_from, freq_to, t)
		phase += TAU * freq / SAMPLE_RATE
		var wave := sin(phase)
		if square:
			wave = signf(wave) * 0.55
		if noise > 0.0:
			wave = lerpf(wave, rng.randf_range(-1.0, 1.0), noise)
		var envelope := pow(1.0 - t, 1.6)
		data[i] = int(clampf(128.0 + wave * envelope * volume * 120.0, 1.0, 254.0))
	return data


func _music_loop() -> PackedByteArray:
	## 8-second placeholder loop: Am–F–C–G arpeggio + bass pulse, 120 BPM.
	var chords := [
		[110.0, 220.0, 261.63, 329.63],
		[87.31, 174.61, 220.0, 261.63],
		[130.81, 261.63, 329.63, 392.0],
		[98.0, 196.0, 246.94, 293.66],
	]
	var seconds := 8.0
	var count := int(seconds * SAMPLE_RATE)
	var data := PackedByteArray()
	data.resize(count)
	for i in count:
		var t := float(i) / SAMPLE_RATE
		var bar := int(t / 2.0) % 4
		var step := int(t * 8.0) % 8
		var chord: Array = chords[bar]
		var arp_freq: float = chord[1 + (step % 3)]
		var step_t := fmod(t, 0.125) / 0.125
		var arp := sin(TAU * arp_freq * t) * pow(1.0 - step_t, 1.4) * 0.30
		var bass := sin(TAU * float(chord[0]) * t) * 0.34
		var hat := 0.0
		if step % 2 == 1:
			hat = sin(TAU * 6200.0 * t) * pow(1.0 - step_t, 3.0) * 0.05
		data[i] = int(clampf(128.0 + (arp + bass + hat) * 105.0, 1.0, 254.0))
	return data


func _build_streams() -> void:
	_streams["shoot"] = _wav(_tone(920.0, 420.0, 0.07, 0.35, true))
	_streams["enemy_hit"] = _wav(_tone(300.0, 180.0, 0.06, 0.4, false, 0.35))
	_streams["explosion"] = _wav(_tone(160.0, 40.0, 0.42, 0.95, false, 0.85))
	_streams["big_explosion"] = _wav(_tone(120.0, 28.0, 0.95, 1.0, false, 0.9))
	_streams["pickup"] = _wav(_tone(660.0, 1320.0, 0.16, 0.55))
	_streams["coin"] = _wav(_tone(1180.0, 1560.0, 0.09, 0.4))
	_streams["hurt"] = _wav(_tone(240.0, 90.0, 0.30, 0.85, true, 0.25))
	_streams["emp"] = _wav(_tone(180.0, 1500.0, 0.45, 0.8))
	_streams["shield"] = _wav(_tone(420.0, 840.0, 0.28, 0.55))
	_streams["missile"] = _wav(_tone(300.0, 980.0, 0.32, 0.6, false, 0.3))
	_streams["warning"] = _wav(_tone(520.0, 520.0, 0.34, 0.7, true))
	_streams["music"] = _wav(_music_loop(), true)


func play(name: String, volume_db: float = -6.0) -> void:
	if muted or not _streams.has(name):
		return
	if name == "shoot":
		var now := Time.get_ticks_msec()
		if now - _last_shoot_ms < 70:
			return
		_last_shoot_ms = now
	var p := _players[_next_player]
	_next_player = (_next_player + 1) % _players.size()
	p.stream = _streams[name]
	p.volume_db = volume_db
	p.play()


## Music tracks: "menu" (hangar), "forest" (stage), "boss" (Iron Wolf).
## Real files live in res://audio/<track>.ogg|.mp3 and loop; missing
## files fall back to the synth placeholder. Crossfade ~0.9s.
const MUSIC_VOLUME_DB := -7.0 # Mureka tracks normalized to -14 LUFS; sit under SFX
const SYNTH_VOLUME_DB := -17.0


func _track_stream(track: String) -> Dictionary:
	if _file_streams.has(track):
		return _file_streams[track]
	for ext in ["ogg", "mp3"]:
		var path := "res://audio/%s.%s" % [track, ext]
		if ResourceLoader.exists(path):
			var stream: AudioStream = load(path)
			if stream is AudioStreamOggVorbis:
				(stream as AudioStreamOggVorbis).loop = true
			elif stream is AudioStreamMP3:
				(stream as AudioStreamMP3).loop = true
			var found := {"stream": stream, "volume_db": MUSIC_VOLUME_DB,
				"from_file": true}
			_file_streams[track] = found
			return found
	var fallback := {"stream": _streams["music"],
		"volume_db": SYNTH_VOLUME_DB, "from_file": false}
	_file_streams[track] = fallback
	return fallback


func has_file_track(track: String) -> bool:
	return bool(_track_stream(track)["from_file"])


func play_music(track: String) -> void:
	if track == _current_track and (_music_player.playing or _music_player_b.playing):
		return
	_current_track = track
	if muted:
		return
	var info := _track_stream(track)
	var incoming := _music_player_b if not _music_on_b else _music_player
	var outgoing := _music_player if not _music_on_b else _music_player_b
	_music_on_b = not _music_on_b
	incoming.stream = info["stream"]
	incoming.volume_db = -40.0
	incoming.play()
	var target := float(info["volume_db"])
	var tween := create_tween()
	tween.set_parallel(true)
	tween.tween_property(incoming, "volume_db", target, 0.9)
	if outgoing.playing:
		tween.tween_property(outgoing, "volume_db", -40.0, 0.9)
		tween.chain().tween_callback(outgoing.stop)


func start_music() -> void:
	## Back-compat: resume whatever track the game state last asked for.
	if _current_track == "":
		play_music("menu")
	elif not muted and not (_music_player.playing or _music_player_b.playing):
		var resume := _current_track
		_current_track = ""
		play_music(resume)


func stop_music() -> void:
	_music_player.stop()
	_music_player_b.stop()


func set_muted(value: bool) -> void:
	muted = value
	if muted:
		stop_music()
