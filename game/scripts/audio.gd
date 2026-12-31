class_name EVAudio
extends Node

## Synthesized placeholder audio. The real soundtrack will be original
## Mureka tracks (see docs/musica-mureka-prompts.md, awaiting Diego's
## approval of each prompt). Until then: chiptune-ish SFX and a simple
## looping arpeggio generated in code, clearly a placeholder.

const SAMPLE_RATE := 22050

var _players: Array[AudioStreamPlayer] = []
var _next_player := 0
var _music_player: AudioStreamPlayer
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


func start_music() -> void:
	if muted:
		return
	if not _music_player.playing:
		_music_player.stream = _streams["music"]
		_music_player.play()


func stop_music() -> void:
	_music_player.stop()


func set_muted(value: bool) -> void:
	muted = value
	if muted:
		stop_music()
