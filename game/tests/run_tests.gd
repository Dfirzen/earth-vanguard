extends SceneTree

## Headless logic tests. Run from the repo root:
##   godot --headless --path game --script res://tests/run_tests.gd
## Exit code 0 = all pass, 1 = failure. No editor or display needed.

const Logic := preload("res://scripts/logic.gd")
const Data := preload("res://scripts/data.gd")
const Quality := preload("res://scripts/quality.gd")

var failures := 0
var checks := 0


func check(condition: bool, name: String) -> void:
	checks += 1
	if condition:
		print("  ok   ", name)
	else:
		failures += 1
		printerr("  FAIL ", name)


func _initialize() -> void:
	print("Earth Vanguard logic tests")

	# Regression: retry must fully reset the run (old Canvas bug: score kept
	# accumulating across attempts and inflated the record).
	var state := Logic.new_run_state()
	state["score"] = 650
	state["coins"] = 17
	state["hearts"] = 1
	state["power"] = 4
	state["kills"] = 9
	state["stage_time"] = 42.0
	state["wave_index"] = 7
	state["boss_spawned"] = true
	state["cooldowns"]["emp"] = 5.0
	Logic.reset_run(state)
	check(int(state["score"]) == 0, "retry resets score to 0")
	check(int(state["coins"]) == 0, "retry resets coins")
	check(int(state["hearts"]) == Logic.START_HEARTS, "retry restores hearts")
	check(int(state["power"]) == 1, "retry resets power to 1")
	check(int(state["kills"]) == 0, "retry resets kills")
	check(float(state["stage_time"]) == 0.0, "retry resets stage time")
	check(int(state["wave_index"]) == 0, "retry resets wave index")
	check(not bool(state["boss_spawned"]), "retry clears boss flag")
	check(float(state["cooldowns"]["emp"]) == 0.0, "retry clears cooldowns")

	# Scoring / economy.
	var s2 := Logic.new_run_state()
	check(Logic.add_score(s2, "drone") == 100, "drone is worth 100")
	check(int(s2["score"]) == 100 and int(s2["kills"]) == 1, "score and kills accumulate")
	check(Logic.upgrade_cost(0) == 250, "first upgrade costs 250")
	check(Logic.upgrade_cost(1) > Logic.upgrade_cost(0), "upgrade costs rise")
	check(Logic.upgrade_cost(8) > Logic.upgrade_cost(4) * 2, "late upgrades cost much more")

	# Power / heal caps convert to score instead of vanishing.
	var s3 := Logic.new_run_state()
	s3["power"] = Logic.MAX_POWER
	check(not Logic.apply_power_up(s3), "power-up at max does not exceed cap")
	check(int(s3["power"]) == Logic.MAX_POWER and int(s3["score"]) == 250,
		"max power-up converts to +250")
	s3["hearts"] = Logic.MAX_HEARTS
	check(not Logic.apply_heal(s3), "heal at max hearts does not exceed cap")

	# Damage: loses a heart and a power level; death at zero hearts.
	var s4 := Logic.new_run_state()
	s4["power"] = 3
	check(not Logic.apply_damage(s4), "first hit is not fatal")
	check(int(s4["hearts"]) == 2 and int(s4["power"]) == 2, "hit costs heart + power")
	s4["hearts"] = 1
	check(Logic.apply_damage(s4), "hit at 1 heart is fatal")

	# Bullet streams grow with power and stay symmetric.
	for power in range(1, Logic.MAX_POWER + 1):
		var streams := Logic.bullet_streams(power)
		check(streams.size() == power, "power %d fires %d stream(s)" % [power, power])
		var symmetric := true
		for i in streams.size():
			if absf(float(streams[i]) + float(streams[streams.size() - 1 - i])) > 0.001:
				symmetric = false
		check(symmetric, "power %d streams are symmetric" % power)

	# Abilities: trigger sets cooldown, cannot retrigger, ticking re-arms.
	var s5 := Logic.new_run_state()
	check(Logic.trigger_ability(s5, "emp"), "EMP triggers when ready")
	check(not Logic.trigger_ability(s5, "emp"), "EMP cannot retrigger on cooldown")
	check(not Logic.trigger_ability(s5, "nope"), "unknown ability rejected")
	Logic.tick_cooldowns(s5, 12.0)
	check(Logic.ability_ready(s5, "emp"), "EMP ready again after cooldown")

	# Boss rage threshold.
	check(Logic.boss_is_enraged(35.0, 100.0), "boss enrages at 35% HP")
	check(not Logic.boss_is_enraged(36.0, 100.0), "boss calm above 35% HP")

	# Wave data sanity: sorted times, known kinds, boss is last.
	var last_time := -1.0
	var waves_ok := true
	for wave in Data.WAVES:
		if float(wave[0]) < last_time:
			waves_ok = false
		last_time = float(wave[0])
		if String(wave[1]) != "boss" and not Data.ENEMIES.has(wave[1]):
			waves_ok = false
	check(waves_ok, "waves are time-sorted with known enemy kinds")
	check(String(Data.WAVES[Data.WAVES.size() - 1][1]) == "boss", "boss wave is last")
	# Gentle opening: first three waves are unarmed drones only.
	var gentle := true
	for i in 3:
		if String(Data.WAVES[i][1]) != "drone":
			gentle = false
	check(gentle, "opening waves teach with drones only")

	# Quality tiers: Automático = Alto on desktop, Baixo on phone/web-phone.
	check(Quality.resolve_tier("auto", ["windows", "pc"]) == "alto",
		"auto quality is Alto on desktop")
	check(Quality.resolve_tier("auto", ["android", "mobile"]) == "baixo",
		"auto quality is Baixo on Android")
	check(Quality.resolve_tier("auto", ["web", "web_android"]) == "baixo",
		"auto quality is Baixo on web phone")
	check(Quality.resolve_tier("auto", ["web"]) == "alto",
		"auto quality is Alto on desktop web")
	check(Quality.resolve_tier("alto", ["android"]) == "alto",
		"manual Alto wins over platform")
	check(Quality.resolve_tier("baixo", ["windows"]) == "baixo",
		"manual Baixo wins over platform")
	check(Quality.resolve_tier("banana", ["windows"]) == "alto",
		"unknown quality mode falls back to auto")
	var high := Quality.tier_settings("alto")
	var low := Quality.tier_settings("baixo")
	check(int(high["msaa_3d"]) == 2 and int(low["msaa_3d"]) == 0,
		"Alto has MSAA 4x, Baixo has AA off")
	check(bool(high["fake_ao"]) and bool(high["shaders"]) and bool(high["directional_shadows"]),
		"Alto enables fake AO, shaders and real shadows")
	check(not bool(low["fake_ao"]) and not bool(low["shaders"]),
		"Baixo disables fake AO and shaders")
	check(int(low["cloud_count"]) < int(high["cloud_count"]),
		"Baixo renders fewer clouds")
	check(float(low["particle_factor"]) < float(high["particle_factor"]),
		"Baixo caps particles lower")

	# Altitude pass: clouds fade for boss / dense bullets (readability rule).
	check(Quality.cloud_opacity_factor(false, 0) == 1.0,
		"clouds full opacity in calm sky")
	check(Quality.cloud_opacity_factor(true, 0) <= 0.45,
		"clouds fade when boss is up")
	check(Quality.cloud_opacity_factor(false, 60) <= 0.4,
		"clouds fade under dense bullets")
	check(Quality.cloud_opacity_factor(true, 120) >= 0.3,
		"cloud fade has a floor, never fully vanishes mid-fight")
	check(Quality.cloud_opacity_factor(false, 40) > Quality.cloud_opacity_factor(false, 80),
		"more bullets, fainter clouds")

	# Graphics options persist through the profile round-trip.
	var saved := Quality.options_to_profile("baixo", false)
	var loaded := Quality.options_from_profile(saved)
	check(loaded["quality_mode"] == "baixo" and loaded["altitude"] == false,
		"quality + altitude survive profile round-trip")
	var defaults := Quality.options_from_profile({})
	check(defaults["quality_mode"] == "auto" and defaults["altitude"] == true,
		"missing profile defaults to auto + altitude on")
	check(Quality.options_from_profile({"quality_mode": "x"})["quality_mode"] == "auto",
		"corrupt saved quality mode sanitized")

	# Altitude iteration 2: dramatic separation, readable in a still.
	var alt_on := Quality.altitude_profile(true)
	var alt_off := Quality.altitude_profile(false)
	check(float(alt_on["plane_y"]) > float(alt_off["plane_y"]) * 2.0,
		"altitude ON flight plane is more than twice as high")
	check(float(alt_on["terrain_speed"]) < float(alt_off["terrain_speed"]) * 0.65,
		"altitude ON ground scrolls much slower (far below)")
	check(float(alt_on["cloud_speed"]) > float(alt_on["terrain_speed"]) * 2.0,
		"cloud layer races past far faster than the ground")
	check(float(alt_on["scenery_scale"]) < 0.55,
		"altitude ON scenery shrinks below 55% (far below)")
	check(float(alt_on["haze"]) > 0.2, "altitude ON ground is hazier")
	check(float(alt_on["shadow_dx"]) > float(alt_off["shadow_dx"]) * 3.0
		and float(alt_on["shadow_dz"]) > float(alt_off["shadow_dz"]) * 3.0,
		"altitude ON shadow is far offset from the ship")
	check(float(alt_on["shadow_scale"]) < float(alt_off["shadow_scale"]) * 0.6
		and float(alt_on["shadow_alpha_factor"]) < float(alt_off["shadow_alpha_factor"]),
		"altitude ON shadow is smaller and fainter")
	check(bool(high["wind_streaks"]) and not bool(low["wind_streaks"]),
		"wind streaks are Alto-only")
	check(float(low["cloud_scale"]) < float(high["cloud_scale"]),
		"Baixo clouds are smaller than Alto clouds")

	# v2 portrait lock: Godot 4.8 handheld orientation is an int enum
	# (1 = portrait). The v1 string value silently fell back to
	# landscape in the Android manifest (screenOrientation=0).
	check(int(ProjectSettings.get_setting(
		"display/window/handheld/orientation", 0)) == 1,
		"handheld orientation enum is 1 (portrait) for Android export")

	# v2 round thumb buttons: big, circular, corner-anchored, no clipping.
	var layout := Logic.ability_button_layout(Vector2(720, 1280))
	var layout_ok := true
	for ability in layout.keys():
		var rect: Rect2 = layout[ability]
		if rect.position.x < 0.0 or rect.position.y < 0.0 \
				or rect.end.x > 720.0 or rect.end.y > 1280.0:
			layout_ok = false
		if absf(rect.size.x - rect.size.y) > 0.01:
			layout_ok = false # square bounds = true circle
	check(layout_ok, "ability buttons fit portrait screen, circular bounds")
	check((layout["emp"] as Rect2).size.x >= 140.0,
		"EMP thumb button is big (>=140px on 720 wide)")
	check((layout["shield"] as Rect2).size.x >= 110.0
		and (layout["missiles"] as Rect2).size.x >= 110.0,
		"shield/missiles thumb buttons are big (>=110px)")
	check((layout["emp"] as Rect2).end.x >= 720.0 - 24.0
		and (layout["emp"] as Rect2).end.y >= 1280.0 - 24.0,
		"EMP sits in the bottom-right corner")
	var layout_land := Logic.ability_button_layout(Vector2(1280, 720))
	var land_ok := true
	for ability in layout_land.keys():
		var rect: Rect2 = layout_land[ability]
		if rect.position.x < 0.0 or rect.position.y < 0.0 \
				or rect.end.x > 1280.0 or rect.end.y > 720.0:
			land_ok = false
	check(land_ok, "ability buttons fit landscape desktop too")

	# v2 pace: faster than v1, opening still gentle (checked above).
	check(float(Data.ENEMIES["drone"]["speed"]) >= 3.0
		and float(Data.ENEMIES["kamikaze"]["speed"]) >= 3.9,
		"enemy speeds raised ~18% for v2 pace")
	check(Data.BOSS_TIME <= 60.0, "boss arrives sooner (58s, was 66s)")

	# v2 river continuity: shared endpoints across chunk joints, gentle
	# lateral steps between samples, far (negative) recycled indices too.
	var river_ok := true
	for idx in range(-40, 40):
		var end_x := Data.river_point(idx, 3.0).x
		var next_start_x := Data.river_point(idx + 1, -3.0).x
		if absf(end_x - next_start_x) > 0.0001:
			river_ok = false
	check(river_ok, "river endpoints match across every chunk joint")
	var step_ok := true
	var prev_x := Data.river_point(-9, -3.0).x
	for idx in range(-9, 10):
		for seg in range(1, 7):
			var x := Data.river_point(idx, -3.0 + float(seg)).x
			if absf(x - prev_x) > 0.45: # segment overlap covers this
				step_ok = false
			prev_x = x
	check(step_ok, "river lateral steps stay small (no disconnected jumps)")

	print("RESULT: %d checks, %d failures" % [checks, failures])
	quit(0 if failures == 0 else 1)
