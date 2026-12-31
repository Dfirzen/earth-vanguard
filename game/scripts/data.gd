class_name EVData
extends RefCounted

## Stage / enemy / wave data for World 1 — Forest (vertical slice).
## Presentation code reads this; balancing changes belong here, not in main.gd.
##
## Difficulty intent (Diego's design): the opening teaches one pattern at a
## time, Gradius-gentle. Combinations only appear after each enemy type has
## been introduced alone. Bullet-hell density is for later worlds.

const PLAYFIELD_HALF_WIDTH := 4.3
const PLAYER_Z_MIN := -1.5
const PLAYER_Z_MAX := 4.6
const SPAWN_Z := -15.0
const DESPAWN_Z := 7.5

const ENEMIES := {
	"drone": {
		"hp": 2.0, "speed": 2.6, "radius": 0.42, "coins": 1,
		"pattern": "sine", "fire_interval": 0.0,
	},
	"shooter": {
		"hp": 6.0, "speed": 1.9, "radius": 0.5, "coins": 2,
		"pattern": "hover_strafe", "fire_interval": 2.4,
	},
	"kamikaze": {
		"hp": 1.0, "speed": 3.4, "radius": 0.36, "coins": 1,
		"pattern": "dive", "fire_interval": 0.0,
	},
	"heavy": {
		"hp": 26.0, "speed": 1.05, "radius": 0.85, "coins": 6,
		"pattern": "slow_advance", "fire_interval": 3.0,
	},
	"carrier": {
		"hp": 8.0, "speed": 1.7, "radius": 0.55, "coins": 3,
		"pattern": "sine", "fire_interval": 0.0,
	},
}

const BOSS := {
	"name": "IRON WOLF",
	"hp": 420.0,
	"radius": 1.55,
	"hover_z": -6.8,
}

## Wave timeline. Each entry: [time_seconds, kind, count, formation, center_x]
## formations: line, vee, column, pair, single
const WAVES: Array = [
	# --- Teaching: one idea at a time, lots of air between waves. ---
	[1.5, "drone", 3, "line", 0.0],
	[6.0, "drone", 5, "vee", -1.2],
	[11.0, "drone", 5, "vee", 1.4],
	[16.0, "shooter", 1, "single", 0.0],
	[21.0, "carrier", 1, "single", -1.6], # first power-up, clearly signalled
	[25.0, "kamikaze", 2, "pair", 0.0],
	# --- First combinations, still sparse. ---
	[30.0, "drone", 5, "line", 0.0],
	[33.0, "shooter", 2, "pair", 0.0],
	[38.0, "kamikaze", 4, "line", -0.8],
	[43.0, "carrier", 1, "single", 1.8],
	[46.0, "heavy", 1, "single", 0.0],
	[52.0, "drone", 7, "vee", 0.0],
	[56.0, "shooter", 2, "pair", -0.6],
	[60.0, "kamikaze", 4, "vee", 0.8],
	# --- Boss gate. ---
	[66.0, "boss", 1, "single", 0.0],
]

const BOSS_TIME := 66.0


static func formation_offsets(formation: String, count: int) -> Array:
	var offsets: Array = []
	match formation:
		"line":
			for i in count:
				offsets.append(Vector2((float(i) - float(count - 1) / 2.0) * 1.15, 0.0))
		"vee":
			for i in count:
				var side := float(i) - float(count - 1) / 2.0
				offsets.append(Vector2(side * 1.05, absf(side) * 0.85))
		"column":
			for i in count:
				offsets.append(Vector2(0.0, float(i) * 1.1))
		"pair":
			offsets.append(Vector2(-2.1, 0.0))
			if count > 1:
				offsets.append(Vector2(2.1, 0.0))
		_:
			offsets.append(Vector2.ZERO)
	return offsets
