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

	print("RESULT: %d checks, %d failures" % [checks, failures])
	quit(0 if failures == 0 else 1)
