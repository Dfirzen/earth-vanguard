extends SceneTree

## Headless logic tests. Run from the repo root:
##   godot --headless --path game --script res://tests/run_tests.gd
## Exit code 0 = all pass, 1 = failure. No editor or display needed.

const Logic := preload("res://scripts/logic.gd")
const Data := preload("res://scripts/data.gd")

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

	print("RESULT: %d checks, %d failures" % [checks, failures])
	quit(0 if failures == 0 else 1)
