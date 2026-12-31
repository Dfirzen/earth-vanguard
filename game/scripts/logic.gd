class_name EVLogic
extends RefCounted

## Pure game rules, kept free of nodes/rendering so they can be unit-tested
## headlessly (see tests/run_tests.gd). The old Canvas version shipped a bug
## where "Tentar novamente" kept the previous score; reset_run() is the
## regression-tested contract that prevents that class of bug.

const MAX_POWER := 5
const START_HEARTS := 3
const MAX_HEARTS := 5

const ABILITIES := {
	"emp": {"cooldown": 12.0, "label": "EMP"},
	"shield": {"cooldown": 14.0, "label": "ESCUDO"},
	"missiles": {"cooldown": 8.0, "label": "MÍSSEIS"},
}

const ENEMY_SCORE := {
	"drone": 100,
	"shooter": 200,
	"kamikaze": 150,
	"heavy": 500,
	"carrier": 300,
	"boss": 5000,
}


static func new_run_state() -> Dictionary:
	return {
		"score": 0,
		"coins": 0,
		"hearts": START_HEARTS,
		"power": 1,
		"kills": 0,
		"stage_time": 0.0,
		"wave_index": 0,
		"boss_spawned": false,
		"boss_defeated": false,
		"finished": false,
		"cooldowns": {"emp": 0.0, "shield": 0.0, "missiles": 0.0},
	}


## Full reset for retry: every per-run field returns to its initial value.
## High score / persistent profile deliberately live outside this dictionary.
static func reset_run(state: Dictionary) -> Dictionary:
	var fresh := new_run_state()
	for key in fresh.keys():
		state[key] = fresh[key]
	return state


static func add_score(state: Dictionary, enemy_kind: String) -> int:
	var gained: int = int(ENEMY_SCORE.get(enemy_kind, 0))
	state["score"] = int(state["score"]) + gained
	state["kills"] = int(state["kills"]) + 1
	return gained


static func apply_power_up(state: Dictionary) -> bool:
	if int(state["power"]) >= MAX_POWER:
		# At max power a power-up converts to score instead of doing nothing.
		state["score"] = int(state["score"]) + 250
		return false
	state["power"] = int(state["power"]) + 1
	return true


static func apply_heal(state: Dictionary) -> bool:
	if int(state["hearts"]) >= MAX_HEARTS:
		state["score"] = int(state["score"]) + 250
		return false
	state["hearts"] = int(state["hearts"]) + 1
	return true


static func apply_damage(state: Dictionary) -> bool:
	## Returns true when the player is out of hearts.
	state["hearts"] = maxi(0, int(state["hearts"]) - 1)
	if int(state["power"]) > 1:
		state["power"] = int(state["power"]) - 1
	return int(state["hearts"]) <= 0


static func bullet_streams(power: int) -> Array:
	## Lateral offsets (in world units) of the player's bullet streams.
	match clampi(power, 1, MAX_POWER):
		1:
			return [0.0]
		2:
			return [-0.18, 0.18]
		3:
			return [-0.34, 0.0, 0.34]
		4:
			return [-0.46, -0.16, 0.16, 0.46]
		_:
			return [-0.58, -0.3, 0.0, 0.3, 0.58]


static func upgrade_cost(level: int) -> int:
	## Coin cost curve for permanent upgrades (hangar economy, later worlds).
	## Gentle at first, steeper later; level is the current level (0-based).
	if level < 0:
		return 0
	return int(round(250.0 * pow(1.55, float(level)) / 10.0)) * 10


static func ability_ready(state: Dictionary, ability: String) -> bool:
	return float(state["cooldowns"].get(ability, 0.0)) <= 0.0


static func trigger_ability(state: Dictionary, ability: String) -> bool:
	if not ABILITIES.has(ability) or not ability_ready(state, ability):
		return false
	state["cooldowns"][ability] = float(ABILITIES[ability]["cooldown"])
	return true


static func tick_cooldowns(state: Dictionary, delta: float) -> void:
	for ability in state["cooldowns"].keys():
		state["cooldowns"][ability] = maxf(0.0, float(state["cooldowns"][ability]) - delta)


static func boss_is_enraged(hp: float, max_hp: float) -> bool:
	return max_hp > 0.0 and hp / max_hp <= 0.35


## Round thumb-button cluster (Diego playtest v2): big circular ability
## buttons anchored to the bottom-right corner — EMP largest in the very
## corner, shield to its left, missiles above it. Pure layout math so the
## portrait no-clipping / minimum thumb size contract is unit-tested.
## Returns {ability: Rect2} in viewport pixels.
static func ability_button_layout(viewport: Vector2) -> Dictionary:
	var margin := 22.0
	var gap := 14.0
	var d_emp := clampf(minf(viewport.x, viewport.y) * 0.20, 104.0, 156.0)
	var d_small := d_emp * 0.84
	var emp_pos := Vector2(viewport.x - margin - d_emp, viewport.y - margin - d_emp)
	return {
		"emp": Rect2(emp_pos, Vector2(d_emp, d_emp)),
		"shield": Rect2(Vector2(emp_pos.x - gap - d_small,
			viewport.y - margin - d_small), Vector2(d_small, d_small)),
		"missiles": Rect2(Vector2(viewport.x - margin - d_small,
			emp_pos.y - gap - d_small), Vector2(d_small, d_small)),
	}
