extends Node3D

## Earth Vanguard reboot — vertical slice (World 1, Forest).
## Hangar + one full stage + mini-boss, voxel models built in code.
## Rules live in logic.gd, balancing/waves in data.gd, models in voxel.gd,
## placeholder synth audio in audio.gd. This file orchestrates the run.

const Logic := preload("res://scripts/logic.gd")
const Data := preload("res://scripts/data.gd")
const Voxel := preload("res://scripts/voxel.gd")
const AudioScript := preload("res://scripts/audio.gd")
const Quality := preload("res://scripts/quality.gd")
const CloudShader := preload("res://shaders/cloud.gdshader")
const WaterShader := preload("res://shaders/water.gdshader")
const VignetteShader := preload("res://shaders/vignette.gdshader")

enum State { HANGAR, PLAYING, PAUSED, GAME_OVER, VICTORY }


## Radial cooldown sweep drawn over a round ability button: a bright arc
## that drains clockwise while the ability recharges.
class CooldownRing:
	extends Control
	var fraction := 0.0 # 1 = just used, 0 = ready
	var ring_color := Color(1, 1, 1, 0.9)

	func _draw() -> void:
		if fraction <= 0.001:
			return
		var center := size / 2.0
		var radius := minf(size.x, size.y) / 2.0 - 5.0
		draw_arc(center, radius, -PI / 2.0,
			-PI / 2.0 + TAU * clampf(fraction, 0.0, 1.0), 48, ring_color, 7.0, true)

const TERRAIN_SPEED := 7.2 # v2 pace: +16% (Diego: um pouco mais rápido)
const TERRAIN_SPEED_ALTITUDE := 4.2 # ground far below: scrolls much slower
const CLOUD_SPEED := 12.4 # cloud layer races past under the ship
const CLOUD_POOL := 26
const CHUNK_LENGTH := 6.0
const CHUNK_COUNT := 9
const PLAYER_Y := 1.22 # altitude OFF: old close-to-the-treetops plane
const PLAYER_Y_ALTITUDE := 2.65 # altitude ON: way up in the sky
const CLOUD_EDGE_ALPHA := 0.55
const CLOUD_VEIL_ALPHA := 0.17
const PLAYER_HITBOX := 0.27
const MAX_PARTICLES := 240
const MAX_FLOATERS := 24

var state: int = State.HANGAR
var run: Dictionary = Logic.new_run_state()
var high_score := 0
var sensitivity := 1.0
var quality_mode: String = Quality.MODE_AUTO
var quality_tier: String = Quality.TIER_HIGH
var qsettings: Dictionary = {}
var altitude_enabled := true
var cli_quality := ""
var cli_altitude := -1 # -1 = no CLI override, 0 = off, 1 = on

var camera: Camera3D
var environment: Environment
var sun: DirectionalLight3D
var cloud_root: Node3D
var clouds: Array = []
var cloud_materials: Dictionary = {}
var cloud_alpha_current := 1.0
var wind_root: Node3D
var wind_streaks: Array = []
var water_material: Material
var contrail_timer := 0.0
var camera_shake := 0.0
var audio: Node
var rng := RandomNumberGenerator.new()

var terrain_chunks: Array = []
var chunk_counter := 0
var next_far_chunk_index := -1 # recycled chunks continue the sequence
var hangar_ship: Node3D
var player: Node3D
var shield_bubble: MeshInstance3D
var player_pos := Vector3(0, PLAYER_Y, 3.1)
var player_target := Vector3(0, PLAYER_Y, 3.1)
var player_vel_x := 0.0
var fire_timer := 0.0
var invuln_timer := 0.0
var shield_timer := 0.0
var pointer_active := false
var pointer_is_touch := false
var last_pointer_screen := Vector2.ZERO
var elapsed := 0.0
var end_timer := -1.0
var warned_boss := false
var warning_timer := 0.0

var enemies: Array = []
var player_bullets: Array = []
var enemy_bullets: Array = []
var missiles: Array = []
var pickups: Array = []
var particles: Array = []
var floaters: Array = []
var bullet_pool: Array = []
var boss: Dictionary = {}

var ui: Dictionary = {}
var smoke_mode := false
var smoke_step := 0
var smoke_started_ms := 0
var shots_prefix := ""
var shots_step := 0
var shots_started_ms := 0


func _ready() -> void:
	# Vertical on phones (Diego playtest v2: v1 opened horizontal because
	# the handheld orientation was a string and Godot fell back to
	# landscape). Project setting is the int enum 1 (portrait) now;
	# enforce at runtime too. Desktop windows stay free/responsive.
	if OS.has_feature("mobile") or OS.has_feature("android") or OS.has_feature("ios"):
		DisplayServer.screen_set_orientation(DisplayServer.SCREEN_PORTRAIT)
	rng.randomize()
	_parse_args()
	_load_profile()
	if cli_quality != "":
		quality_mode = Quality.normalize_mode(cli_quality)
	if cli_altitude >= 0:
		altitude_enabled = cli_altitude == 1
	quality_tier = Quality.resolve_tier(quality_mode, _platform_features())
	qsettings = Quality.tier_settings(quality_tier)
	Voxel.fake_ao_enabled = bool(qsettings["fake_ao"])
	_setup_world()
	_build_terrain()
	_build_clouds()
	_build_wind_streaks()
	hangar_ship = Voxel.build_player(-0.52, 0.30)
	hangar_ship.set_meta("alt_offset", -1.8) # hangar display height, not flight
	hangar_ship.position = Vector3(0, 0.85, -1.1)
	hangar_ship.scale = Vector3.ONE * 1.55
	add_child(hangar_ship)
	player = Voxel.build_player()
	player.visible = false
	add_child(player)
	shield_bubble = _make_shield_bubble()
	player.add_child(shield_bubble)
	audio = AudioScript.new()
	add_child(audio)
	audio.set_muted(bool(ui.get("muted", false)))
	_build_ui()
	get_viewport().size_changed.connect(_apply_responsive)
	_apply_responsive()
	_apply_quality()
	_apply_altitude()
	_show_hangar()
	audio.start_music()


func _plane_y() -> float:
	## Flight-plane height. Everything that flies (player, enemies, boss,
	## bullets, pickups, pointer ray) shares it, so raising the plane is a
	## pure visual change: hitbox, speeds and bounds are untouched.
	return PLAYER_Y_ALTITUDE if altitude_enabled else PLAYER_Y


func _parse_args() -> void:
	for arg in OS.get_cmdline_user_args():
		if arg == "--smoke":
			smoke_mode = true
			smoke_started_ms = Time.get_ticks_msec()
		elif arg.begins_with("--shots="):
			shots_prefix = arg.trim_prefix("--shots=")
			shots_started_ms = Time.get_ticks_msec()
			rng.seed = 20261231 # deterministic A/B captures
		elif arg.begins_with("--quality="):
			cli_quality = arg.trim_prefix("--quality=")
		elif arg.begins_with("--altitude="):
			cli_altitude = 1 if arg.trim_prefix("--altitude=") == "on" else 0


# --------------------------------------------------------------------- world
func _setup_world() -> void:
	var env := WorldEnvironment.new()
	environment = Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color(0.36, 0.62, 0.78)
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.75, 0.85, 0.95)
	environment.ambient_light_energy = 0.62
	environment.fog_enabled = true
	environment.fog_light_color = Color(0.55, 0.72, 0.82)
	environment.fog_density = 0.005
	env.environment = environment
	add_child(env)

	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, -28, 0)
	sun.light_energy = 1.15
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 60.0
	add_child(sun)

	camera = Camera3D.new()
	camera.fov = 56.0
	add_child(camera)
	_apply_camera(0.0)


func _apply_camera(_delta: float) -> void:
	var size := get_viewport().get_visible_rect().size
	var aspect := size.x / maxf(size.y, 1.0)
	var target_pos: Vector3
	var look_at_point := Vector3(0, 0, -2.6)
	if altitude_enabled:
		# Camera rises with the flight plane and tilts a little more
		# top-down, so the shrunken hazy ground reads far below the ship
		# even in a still screenshot (Sky Wings proportion principle:
		# ship big in the foreground, landmarks small underneath).
		if aspect < 0.85: # portrait phones
			target_pos = Vector3(0, 15.4, 10.8)
			camera.fov = 58.0
		elif aspect < 1.35:
			target_pos = Vector3(0, 13.6, 9.9)
			camera.fov = 55.0
		else: # landscape / desktop
			target_pos = Vector3(0, 11.6, 9.3)
			camera.fov = 52.0
		look_at_point = Vector3(0, 1.05, -2.9 if aspect < 1.35 else -3.4)
	elif aspect < 0.85: # portrait phones
		target_pos = Vector3(0, 12.4, 9.8)
		camera.fov = 58.0
	elif aspect < 1.35:
		target_pos = Vector3(0, 10.6, 9.0)
		camera.fov = 55.0
	else: # landscape / desktop
		target_pos = Vector3(0, 8.9, 8.4)
		camera.fov = 52.0
		look_at_point = Vector3(0, 0, -3.2)
	if camera_shake > 0.001:
		target_pos += Vector3(
			rng.randf_range(-1, 1), rng.randf_range(-1, 1), 0) * camera_shake
	camera.position = target_pos
	camera.look_at(look_at_point, Vector3.UP)


func _make_shield_bubble() -> MeshInstance3D:
	var inst := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.95
	sphere.height = 1.9
	sphere.radial_segments = 24
	sphere.rings = 12
	inst.mesh = sphere
	inst.material_override = Voxel.material(Color(0.35, 0.85, 1.0), 0.6, 0.22)
	inst.visible = false
	return inst


# ------------------------------------------------------------------- terrain
func _build_terrain() -> void:
	for i in CHUNK_COUNT:
		var chunk := Node3D.new()
		chunk.position.z = -27.0 + float(i) * CHUNK_LENGTH
		add_child(chunk)
		terrain_chunks.append(chunk)
		_fill_chunk(chunk, chunk_counter)
		chunk_counter += 1


func _haze(color: Color) -> Color:
	## Altitude pass: ground colors pulled toward pale blue-green so the
	## forest reads as far below, under a layer of air.
	return color.lerp(Color(0.40, 0.58, 0.52), 0.22) if altitude_enabled else color


func _fill_chunk(chunk: Node3D, index: int) -> void:
	chunk.set_meta("index", index)
	for child in chunk.get_children():
		chunk.remove_child(child)
		child.free()
	var local_rng := RandomNumberGenerator.new()
	local_rng.seed = 9000 + index * 7919
	# Altitude: scenery shrinks to ~46% so trees/rocks/tower read as far
	# below; more, smaller trees make a canopy texture instead of props.
	var scenery := 0.46 if altitude_enabled else 1.0
	Voxel.box(chunk, Vector3(0, -0.26, 0), Vector3(30.0, 0.5, CHUNK_LENGTH),
		_haze(Color(0.20, 0.40, 0.22)))
	# Mown patches / clearings for ground texture and speed reading.
	for i in (11 if altitude_enabled else 7):
		var px := local_rng.randf_range(-11.0, 11.0)
		var pz := local_rng.randf_range(-2.7, 2.7)
		Voxel.box(chunk, Vector3(px, 0.015, pz),
			Vector3(local_rng.randf_range(0.9, 2.2), 0.03, local_rng.randf_range(0.7, 1.6)) * (0.65 if altitude_enabled else 1.0),
			_haze(Color(0.26, 0.48, 0.26)) if i % 2 == 0 else _haze(Color(0.16, 0.34, 0.19)))
	# Meandering river with sandy banks — the main speed landmark.
	# Continuous ribbon (v2 fix): rotated segments join exact sample
	# points of Data.river_point(), whose endpoints are shared between
	# neighbouring chunks, so the river never breaks at a joint.
	var bank_w := 1.25 if altitude_enabled else 2.05
	var water_w := 0.92 if altitude_enabled else 1.55
	for seg in 6:
		var z0 := -CHUNK_LENGTH / 2.0 + float(seg) * CHUNK_LENGTH / 6.0
		var z1 := z0 + CHUNK_LENGTH / 6.0
		var p0 := Data.river_point(index, z0, CHUNK_LENGTH)
		var p1 := Data.river_point(index, z1, CHUNK_LENGTH)
		var mid := (p0 + p1) / 2.0
		var seg_len := p0.distance_to(p1) + 0.22 # overlap kills hairline gaps
		var yaw := atan2(p1.x - p0.x, p1.y - p0.y)
		var bank := Voxel.box(chunk, Vector3(mid.x, 0.02, mid.y),
			Vector3(bank_w, 0.05, seg_len), _haze(Color(0.72, 0.63, 0.43)))
		bank.rotation.y = yaw
		var water := Voxel.box(chunk, Vector3(mid.x, 0.05, mid.y),
			Vector3(water_w, 0.05, seg_len), Color(0.07, 0.42, 0.58), 0.10)
		water.rotation.y = yaw
		if water_material != null:
			water.material_override = water_material
	for i in 3: # foam flecks, riding the actual center line
		var foam_z := local_rng.randf_range(-2.8, 2.8)
		var foam_x := Data.river_point(index, foam_z, CHUNK_LENGTH).x
		Voxel.box(chunk, Vector3(foam_x + local_rng.randf_range(-0.28, 0.28), 0.09,
			foam_z), Vector3(0.34, 0.03, 0.16), Color(0.85, 0.95, 0.98), 0.25)
	# Trees, denser toward the edges so the play corridor stays readable.
	for i in (46 if altitude_enabled else 22):
		var tx := local_rng.randf_range(-11.5, 11.5)
		var tz := local_rng.randf_range(-2.9, 2.9)
		if absf(tx - Data.river_point(index, tz, CHUNK_LENGTH).x) < (0.85 if altitude_enabled else 1.45):
			continue
		if absf(tx) < 4.6 and local_rng.randf() < 0.55:
			continue
		var tree := Voxel.build_tree(local_rng)
		tree.scale = Vector3.ONE * scenery * local_rng.randf_range(0.85, 1.25)
		tree.position = Vector3(tx, 0, tz)
		chunk.add_child(tree)
	for i in (6 if altitude_enabled else 4):
		var rock := Voxel.build_rock(local_rng)
		rock.scale = Vector3.ONE * scenery
		rock.position = Vector3(local_rng.randf_range(-11.0, 11.0), 0,
			local_rng.randf_range(-2.9, 2.9))
		chunk.add_child(rock)
	# Flower dots: small warm accents, kept dimmer than enemy bullets.
	var flower_colors := [Color(0.85, 0.62, 0.30), Color(0.80, 0.55, 0.65), Color(0.88, 0.85, 0.60)]
	for i in (16 if altitude_enabled else 10):
		Voxel.box(chunk, Vector3(local_rng.randf_range(-10.5, 10.5), 0.06,
			local_rng.randf_range(-2.9, 2.9)), Vector3.ONE * (0.08 if altitude_enabled else 0.13),
			flower_colors[i % flower_colors.size()], 0.15)
	# Occasional landmark.
	if posmod(index, 5) == 3:
		var tower := Voxel.build_watchtower()
		tower.scale = Vector3.ONE * (0.55 if altitude_enabled else 1.0)
		tower.position = Vector3(-5.6 if posmod(index / 5, 2) == 0 else 5.6, 0, 0.4)
		chunk.add_child(tower)


func _scroll_terrain(delta: float, speed: float) -> void:
	for chunk in terrain_chunks:
		chunk.position.z += speed * delta
		if chunk.position.z > 13.5:
			chunk.position.z -= CHUNK_LENGTH * CHUNK_COUNT
			# Recycled chunk lands at the far end: it must continue the
			# index sequence downward, or the river/scenery jumps (v1 bug).
			_fill_chunk(chunk, next_far_chunk_index)
			next_far_chunk_index -= 1


# ------------------------------------------------------- altitude and quality
func _platform_features() -> Array:
	var features: Array = []
	for tag in ["windows", "linux", "macos", "android", "ios", "web",
			"web_android", "web_ios", "mobile", "pc"]:
		if OS.has_feature(tag):
			features.append(tag)
	return features


func _build_clouds() -> void:
	cloud_root = Node3D.new()
	add_child(cloud_root)
	_refresh_cloud_materials()
	for i in CLOUD_POOL:
		var cluster := Node3D.new()
		var veil := i % 4 == 3 # every 4th cluster is a faint center veil
		var wing := not veil and i % 5 == 2 # some slide under the wings
		var puffs := rng.randi_range(8, 12)
		for j in puffs:
			# Big fluffy voxel puffs, stacked two layers so the cluster
			# has a bright top and a shaded belly like a real cloud deck.
			var top := j >= puffs / 2
			var puff := Voxel.box(cluster,
				Vector3(rng.randf_range(-1.8, 1.8),
					rng.randf_range(0.12, 0.34) if top else rng.randf_range(-0.24, 0.02),
					rng.randf_range(-0.95, 0.95)),
				Vector3(rng.randf_range(1.5, 2.7), rng.randf_range(0.42, 0.68),
					rng.randf_range(1.05, 1.85)),
				Color(0.97, 0.99, 1.0))
			puff.material_override = cloud_materials["veil" if veil else "edge"]
		cluster.position = _cloud_spawn_position(rng.randf_range(-26.0, 10.0), veil, wing)
		cloud_root.add_child(cluster)
		clouds.append({"node": cluster, "veil": veil, "wing": wing,
			"speed": rng.randf_range(0.88, 1.14)})


func _cloud_spawn_position(z: float, veil: bool, wing: bool = false) -> Vector3:
	## A real cloud deck BELOW the flight plane (y ~1.5-2.0 vs ship 2.65):
	## big clusters hug the edges/corners, some slide under the wings, the
	## center only gets faint veils, so the bullet corridor stays clean
	## (Jarvis readability rule: bullets fly above and always win depth).
	if veil:
		return Vector3(rng.randf_range(-3.2, 3.2), rng.randf_range(1.35, 1.70), z)
	var side := -1.0 if rng.randf() < 0.5 else 1.0
	if wing:
		return Vector3(side * rng.randf_range(2.1, 3.4), rng.randf_range(1.60, 1.95), z)
	return Vector3(side * rng.randf_range(3.6, 7.8), rng.randf_range(1.50, 2.05), z)


func _refresh_cloud_materials() -> void:
	## Alto: soft-edge shader. Baixo: plain alpha material (cheaper).
	cloud_materials.clear()
	for kind in ["edge", "veil"]:
		var base_alpha := CLOUD_EDGE_ALPHA if kind == "edge" else CLOUD_VEIL_ALPHA
		if bool(qsettings.get("shaders", false)):
			var mat := ShaderMaterial.new()
			mat.shader = CloudShader
			mat.set_shader_parameter("albedo", Color(0.97, 0.99, 1.0, base_alpha))
			mat.set_shader_parameter("alpha_scale", cloud_alpha_current)
			cloud_materials[kind] = mat
		else:
			cloud_materials[kind] = Voxel.material(
				Color(0.97, 0.99, 1.0), 0.0, base_alpha * cloud_alpha_current)
	for cloud in clouds:
		var mat: Material = cloud_materials["veil" if cloud["veil"] else "edge"]
		for puff in cloud["node"].get_children():
			puff.material_override = mat


func _scroll_clouds(delta: float, speed: float) -> void:
	if not altitude_enabled:
		return
	for cloud in clouds:
		var node: Node3D = cloud["node"]
		if not node.visible:
			continue
		node.position.z += speed * float(cloud["speed"]) * delta
		if node.position.z > 11.5:
			node.position = _cloud_spawn_position(node.position.z - 38.0,
				bool(cloud["veil"]), bool(cloud.get("wing", false)))


func _build_wind_streaks() -> void:
	## Alto-only speed lines at the far edges: thin pale streaks racing
	## past below the ship. Kept out of the bullet corridor and long/thin
	## so they can never be mistaken for enemy bullets.
	wind_root = Node3D.new()
	add_child(wind_root)
	for i in 14:
		var side := -1.0 if i % 2 == 0 else 1.0
		var streak := Voxel.box(wind_root,
			Vector3(side * rng.randf_range(4.3, 7.0), rng.randf_range(1.9, 2.5),
				rng.randf_range(-24.0, 10.0)),
			Vector3(0.035, 0.035, rng.randf_range(1.3, 2.2)),
			Color(0.95, 0.98, 1.0), 0.0, 0.32)
		streak.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		wind_streaks.append(streak)


func _update_wind_streaks(delta: float) -> void:
	var active := altitude_enabled and bool(qsettings.get("wind_streaks", false)) \
		and state == State.PLAYING
	wind_root.visible = active
	if not active:
		return
	for streak in wind_streaks:
		streak.position.z += 27.0 * delta
		if streak.position.z > 11.5:
			streak.position.z -= 36.0
			var side := -1.0 if rng.randf() < 0.5 else 1.0
			streak.position.x = side * rng.randf_range(4.3, 7.0)
			streak.position.y = rng.randf_range(1.9, 2.5)


func _update_cloud_alpha(delta: float) -> void:
	## Boss up or bullets dense -> clouds fade out of the way automatically.
	var target := Quality.cloud_opacity_factor(not boss.is_empty(),
		enemy_bullets.size()) if altitude_enabled else 0.0
	cloud_alpha_current = lerpf(cloud_alpha_current, target,
		1.0 - exp(-3.0 * delta))
	for kind in cloud_materials.keys():
		var mat: Material = cloud_materials[kind]
		var base_alpha := CLOUD_EDGE_ALPHA if kind == "edge" else CLOUD_VEIL_ALPHA
		if mat is ShaderMaterial:
			mat.set_shader_parameter("alpha_scale", cloud_alpha_current)
		elif mat is StandardMaterial3D:
			# Shared cached material: duplicate once so fading clouds does
			# not fade every other user of the same color/alpha.
			if not mat.has_meta("cloud_owned"):
				mat = mat.duplicate()
				mat.set_meta("cloud_owned", true)
				cloud_materials[kind] = mat
				for cloud in clouds:
					if ("veil" if cloud["veil"] else "edge") == kind:
						for puff in cloud["node"].get_children():
							puff.material_override = mat
			mat.albedo_color.a = base_alpha * cloud_alpha_current


func _style_blob(unit: Node3D) -> void:
	## A/B altitude: ON = small/faint/far shadow; OFF = old slice shadow.
	var blob := unit.get_node_or_null("BlobShadow") as MeshInstance3D
	if blob == null:
		return
	var radius := float(blob.get_meta("base_radius", 0.58))
	var mat := blob.material_override as StandardMaterial3D
	if altitude_enabled:
		# Shadow lands on the ground far below and far offset: the long
		# ship<->shadow gap is the strongest still-image altitude cue.
		var drop := _plane_y() + float(unit.get_meta("alt_offset", 0.0)) - 0.05
		blob.position = Vector3(0.95, -drop, 1.15)
		var small := radius * 0.60
		blob.scale = Vector3(small, small * 0.75, 1.0)
		if mat != null:
			mat.albedo_color.a = float(blob.get_meta("base_alpha", 0.30)) * 0.78
	else:
		blob.position = Vector3(0.18, -0.52, 0.22)
		var old_radius := radius * 1.24
		blob.scale = Vector3(old_radius, old_radius * 0.75, 1.0)
		if mat != null:
			mat.albedo_color.a = 0.36


func _refill_terrain() -> void:
	for chunk in terrain_chunks:
		_fill_chunk(chunk, int(chunk.get_meta("index", 0)))


func _apply_altitude() -> void:
	cloud_root.visible = altitude_enabled
	environment.background_color = Color(0.45, 0.68, 0.82) if altitude_enabled \
		else Color(0.36, 0.62, 0.78)
	environment.fog_light_color = Color(0.64, 0.78, 0.86)
	environment.fog_density = 0.0034 if altitude_enabled else 0.0018
	if quality_tier == Quality.TIER_LOW:
		environment.fog_density *= 0.7
	_style_blob(player)
	_style_blob(hangar_ship)
	for e in enemies:
		_style_blob(e["node"])
	if not boss.is_empty():
		_style_blob(boss["node"])
	_refill_terrain()


func _apply_quality() -> void:
	## Applies the tier budget from quality.gd. Safe to call live from the
	## hangar: MSAA/shadows/glow switch immediately, scenery refills once.
	get_viewport().msaa_3d = int(qsettings["msaa_3d"]) as Viewport.MSAA
	sun.shadow_enabled = bool(qsettings["directional_shadows"])
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.shadow_blur = 1.2
	sun.shadow_opacity = 0.55
	RenderingServer.directional_shadow_atlas_set_size(
		int(qsettings["shadow_atlas_size"]), false)
	environment.glow_enabled = bool(qsettings["glow"])
	environment.glow_intensity = 0.55
	environment.glow_bloom = 0.06
	environment.adjustment_enabled = bool(qsettings["color_grade"])
	environment.adjustment_saturation = 0.97
	environment.adjustment_contrast = 1.04
	environment.adjustment_brightness = 1.01
	if bool(qsettings["shaders"]):
		if water_material == null:
			var wm := ShaderMaterial.new()
			wm.shader = WaterShader
			water_material = wm
	else:
		water_material = null
	if ui.has("vignette"):
		ui["vignette"].visible = bool(qsettings["shaders"])
	Voxel.fake_ao_enabled = bool(qsettings["fake_ao"])
	var cloud_count := int(qsettings["cloud_count"])
	for i in clouds.size():
		clouds[i]["node"].visible = i < cloud_count
		clouds[i]["node"].scale = Vector3.ONE * float(qsettings.get("cloud_scale", 1.0))
	_refresh_cloud_materials()
	_refill_terrain()
	print("[quality] mode=", quality_mode, " tier=", quality_tier,
		" msaa=", qsettings["msaa_3d"], " shadows=", qsettings["directional_shadows"],
		" fake_ao=", qsettings["fake_ao"], " shaders=", qsettings["shaders"],
		" clouds=", cloud_count, " altitude=", altitude_enabled)


# ------------------------------------------------------------------------ UI
func _style(bg: Color, radius: int = 14, border: Color = Color(0, 0, 0, 0),
		border_w: int = 0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.corner_radius_top_left = radius
	s.corner_radius_top_right = radius
	s.corner_radius_bottom_left = radius
	s.corner_radius_bottom_right = radius
	if border_w > 0:
		s.border_color = border
		s.set_border_width_all(border_w)
	s.content_margin_left = 16
	s.content_margin_right = 16
	s.content_margin_top = 10
	s.content_margin_bottom = 10
	return s


func _label(parent: Control, text: String, font_size: int, color: Color,
		align: HorizontalAlignment = HORIZONTAL_ALIGNMENT_CENTER) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", font_size)
	l.add_theme_color_override("font_color", color)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.55))
	l.add_theme_constant_override("shadow_offset_x", 2)
	l.add_theme_constant_override("shadow_offset_y", 2)
	l.horizontal_alignment = align
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(l)
	return l


func _button(parent: Control, text: String, font_size: int, bg: Color,
		fg: Color = Color.WHITE) -> Button:
	var b := Button.new()
	b.text = text
	b.add_theme_font_size_override("font_size", font_size)
	b.add_theme_color_override("font_color", fg)
	b.add_theme_color_override("font_hover_color", fg)
	b.add_theme_color_override("font_pressed_color", fg)
	b.add_theme_stylebox_override("normal", _style(bg, 16, Color(1, 1, 1, 0.35), 2))
	b.add_theme_stylebox_override("hover", _style(bg.lightened(0.14), 16, Color(1, 1, 1, 0.6), 2))
	b.add_theme_stylebox_override("pressed", _style(bg.darkened(0.16), 16, Color(1, 1, 1, 0.6), 2))
	b.add_theme_stylebox_override("disabled", _style(Color(0.16, 0.20, 0.26, 0.85), 16))
	parent.add_child(b)
	return b


func _full_rect(parent: Node) -> Control:
	var c := Control.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(c)
	return c


func _build_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var vignette := ColorRect.new()
	vignette.set_anchors_preset(Control.PRESET_FULL_RECT)
	vignette.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vignette_mat := ShaderMaterial.new()
	vignette_mat.shader = VignetteShader
	vignette.material = vignette_mat
	layer.add_child(vignette)
	ui["vignette"] = vignette

	# --- Hangar ---
	var hangar := _full_rect(layer)
	ui["hangar"] = hangar
	var title := _label(hangar, "EARTH VANGUARD", 54, Color(0.96, 0.99, 1.0))
	title.set_anchors_preset(Control.PRESET_TOP_LEFT)
	ui["title"] = title
	var subtitle := _label(hangar, "MUNDO 1 · FLORESTA — VERTICAL SLICE", 20, Color(0.75, 0.92, 1.0))
	subtitle.set_anchors_preset(Control.PRESET_TOP_LEFT)
	ui["subtitle"] = subtitle

	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel",
		_style(Color(0.04, 0.10, 0.16, 0.88), 20, Color(0.35, 0.75, 0.95, 0.5), 2))
	hangar.add_child(panel)
	ui["hangar_panel"] = panel
	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 10)
	panel.add_child(vbox)
	_label(vbox, "VANGUARD", 30, Color(1.0, 0.85, 0.40))
	_label(vbox, "Caça equilibrado · tiro automático · EMP / escudo / mísseis", 17,
		Color(0.88, 0.94, 0.98))
	ui["hangar_high"] = _label(vbox, "", 17, Color(0.70, 0.90, 0.80))
	var decolar := _button(vbox, "▶  DECOLAR", 34, Color(0.95, 0.62, 0.10), Color(0.10, 0.08, 0.02))
	decolar.custom_minimum_size = Vector2(0, 68)
	decolar.pressed.connect(start_run)
	var sens_row := HBoxContainer.new()
	sens_row.add_theme_constant_override("separation", 10)
	vbox.add_child(sens_row)
	_label(sens_row, "Sensibilidade", 16, Color(0.88, 0.94, 0.98), HORIZONTAL_ALIGNMENT_LEFT)
	var slider := HSlider.new()
	slider.min_value = 0.6
	slider.max_value = 1.6
	slider.step = 0.05
	slider.value = sensitivity
	slider.custom_minimum_size = Vector2(150, 36)
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.value_changed.connect(func(v: float) -> void:
		sensitivity = v
		_save_profile())
	sens_row.add_child(slider)
	var mute_btn := _button(sens_row, "Som: ligado", 16, Color(0.14, 0.30, 0.44))
	mute_btn.pressed.connect(func() -> void:
		audio.set_muted(not audio.muted)
		mute_btn.text = "Som: desligado" if audio.muted else "Som: ligado"
		if not audio.muted:
			audio.start_music()
		_save_profile())
	ui["mute_btn"] = mute_btn
	var quality_row := HBoxContainer.new()
	quality_row.add_theme_constant_override("separation", 10)
	vbox.add_child(quality_row)
	_label(quality_row, "Qualidade", 16, Color(0.88, 0.94, 0.98), HORIZONTAL_ALIGNMENT_LEFT)
	var quality_btn := OptionButton.new()
	quality_btn.add_item("Automático", 0)
	quality_btn.add_item("Alto (PC)", 1)
	quality_btn.add_item("Baixo (celular)", 2)
	quality_btn.selected = Quality.MODES.find(quality_mode)
	quality_btn.add_theme_font_size_override("font_size", 16)
	quality_btn.custom_minimum_size = Vector2(190, 40)
	quality_btn.item_selected.connect(func(index: int) -> void:
		quality_mode = Quality.MODES[index]
		quality_tier = Quality.resolve_tier(quality_mode, _platform_features())
		qsettings = Quality.tier_settings(quality_tier)
		_apply_quality()
		_apply_altitude()
		_save_profile())
	quality_row.add_child(quality_btn)
	ui["quality_btn"] = quality_btn
	var altitude_check := CheckBox.new()
	altitude_check.text = "Nuvens (altitude)"
	altitude_check.button_pressed = altitude_enabled
	altitude_check.add_theme_font_size_override("font_size", 16)
	altitude_check.add_theme_color_override("font_color", Color(0.88, 0.94, 0.98))
	altitude_check.toggled.connect(func(pressed: bool) -> void:
		altitude_enabled = pressed
		_apply_altitude()
		_save_profile())
	quality_row.add_child(altitude_check)
	ui["altitude_check"] = altitude_check
	var controls := _label(vbox,
		"PC: mouse ou A/S/D + setas · Q EMP · W escudo · E mísseis · P pausa\n" +
		"Celular: arraste o dedo (a nave voa acima dele) e toque nas habilidades",
		15, Color(0.72, 0.82, 0.90))
	controls.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART

	# --- HUD ---
	var hud := _full_rect(layer)
	ui["hud"] = hud
	ui["score"] = _label(hud, "", 26, Color.WHITE, HORIZONTAL_ALIGNMENT_LEFT)
	ui["hearts"] = _label(hud, "", 26, Color(1.0, 0.45, 0.55), HORIZONTAL_ALIGNMENT_LEFT)
	ui["power"] = _label(hud, "", 22, Color(0.65, 0.95, 1.0), HORIZONTAL_ALIGNMENT_RIGHT)
	var pause_btn := _button(hud, "❚❚", 22, Color(0.08, 0.16, 0.24, 0.85))
	pause_btn.pressed.connect(toggle_pause)
	ui["pause_btn"] = pause_btn
	var boss_bar := ProgressBar.new()
	boss_bar.min_value = 0
	boss_bar.max_value = 100
	boss_bar.value = 100
	boss_bar.show_percentage = false
	boss_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	boss_bar.add_theme_stylebox_override("background", _style(Color(0.10, 0.10, 0.14, 0.85), 8))
	boss_bar.add_theme_stylebox_override("fill", _style(Color(0.95, 0.28, 0.30), 8))
	hud.add_child(boss_bar)
	ui["boss_bar"] = boss_bar
	ui["boss_name"] = _label(hud, "", 20, Color(1.0, 0.80, 0.70))
	ui["warning"] = _label(hud, "", 40, Color(1.0, 0.42, 0.36))
	# Big ROUND thumb buttons in the bottom-right corner (Diego v2):
	# EMP largest in the very corner, shield left, missiles above.
	# Semi-transparent so the action stays visible behind them.
	var abilities := Control.new()
	abilities.set_anchors_preset(Control.PRESET_FULL_RECT)
	abilities.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(abilities)
	ui["abilities"] = abilities
	ui["ability_btns"] = {}
	ui["ability_rings"] = {}
	ui["ability_cd"] = {}
	var ability_look := {
		"emp": ["⚡", "EMP", Color(0.05, 0.45, 0.62, 0.78)],
		"shield": ["🛡", "ESCUDO", Color(0.05, 0.42, 0.34, 0.78)],
		"missiles": ["🚀", "MÍSSEIS", Color(0.62, 0.30, 0.05, 0.78)],
	}
	for ability in ["emp", "shield", "missiles"]:
		var look: Array = ability_look[ability]
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		var bg: Color = look[2]
		b.add_theme_stylebox_override("normal",
			_style(bg, 999, Color(1, 1, 1, 0.75), 3))
		b.add_theme_stylebox_override("hover",
			_style(bg.lightened(0.18), 999, Color(1, 1, 1, 0.9), 3))
		b.add_theme_stylebox_override("pressed",
			_style(bg.darkened(0.18), 999, Color(1, 1, 1, 0.95), 4))
		var key: String = ability
		b.pressed.connect(func() -> void: use_ability(key))
		abilities.add_child(b)
		var face := _label(b, "%s\n%s" % [look[0], look[1]], 20, Color.WHITE)
		face.set_anchors_preset(Control.PRESET_FULL_RECT)
		face.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		var ring := CooldownRing.new()
		ring.set_anchors_preset(Control.PRESET_FULL_RECT)
		ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(ring)
		var cd_label := _label(b, "", 30, Color(1, 1, 1, 0.95))
		cd_label.set_anchors_preset(Control.PRESET_FULL_RECT)
		cd_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		ui["ability_btns"][ability] = b
		ui["ability_rings"][ability] = ring
		ui["ability_cd"][ability] = cd_label
	var flash := ColorRect.new()
	flash.color = Color(1, 0.2, 0.2, 0)
	flash.set_anchors_preset(Control.PRESET_FULL_RECT)
	flash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(flash)
	ui["flash"] = flash

	# --- Overlay (pause / game over / victory) ---
	var overlay := _full_rect(layer)
	ui["overlay"] = overlay
	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.05, 0.09, 0.72)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	overlay.add_child(dim)
	var opanel := PanelContainer.new()
	opanel.add_theme_stylebox_override("panel",
		_style(Color(0.05, 0.12, 0.19, 0.96), 20, Color(0.35, 0.75, 0.95, 0.5), 2))
	overlay.add_child(opanel)
	ui["overlay_panel"] = opanel
	var ovbox := VBoxContainer.new()
	ovbox.add_theme_constant_override("separation", 12)
	opanel.add_child(ovbox)
	ui["overlay_title"] = _label(ovbox, "", 40, Color.WHITE)
	ui["overlay_body"] = _label(ovbox, "", 20, Color(0.88, 0.94, 0.98))
	ui["overlay_primary"] = _button(ovbox, "", 26, Color(0.95, 0.62, 0.10), Color(0.10, 0.08, 0.02))
	ui["overlay_primary"].custom_minimum_size = Vector2(0, 58)
	ui["overlay_secondary"] = _button(ovbox, "VOLTAR AO HANGAR", 22, Color(0.14, 0.30, 0.44))
	ui["overlay_secondary"].custom_minimum_size = Vector2(0, 52)
	ui["overlay_secondary"].pressed.connect(_show_hangar)
	overlay.visible = false


func _apply_responsive() -> void:
	var size := get_viewport().get_visible_rect().size
	var w := size.x
	var h := size.y
	var title: Label = ui["title"]
	title.position = Vector2(0, 26)
	title.size = Vector2(w, 64)
	var subtitle: Label = ui["subtitle"]
	subtitle.position = Vector2(0, 92)
	subtitle.size = Vector2(w, 30)
	var panel: PanelContainer = ui["hangar_panel"]
	var panel_w := minf(620.0, w - 32.0)
	panel.size = Vector2(panel_w, 0)
	var panel_h := panel.get_combined_minimum_size().y
	panel.position = Vector2((w - panel_w) / 2.0, maxf(132.0, h - panel_h - 20.0))
	# HUD corners with safe margins; nothing sits under another element.
	ui["score"].position = Vector2(18, 12)
	ui["score"].size = Vector2(300, 34)
	ui["hearts"].position = Vector2(18, 48)
	ui["hearts"].size = Vector2(300, 34)
	ui["power"].position = Vector2(w - 318, 12)
	ui["power"].size = Vector2(300, 34)
	var pause_btn: Button = ui["pause_btn"]
	pause_btn.position = Vector2(w - 76, 52)
	pause_btn.size = Vector2(58, 50)
	var bar_w := minf(560.0, w - 64.0)
	ui["boss_bar"].position = Vector2((w - bar_w) / 2.0, 118)
	ui["boss_bar"].size = Vector2(bar_w, 20)
	ui["boss_name"].position = Vector2((w - bar_w) / 2.0, 84)
	ui["boss_name"].size = Vector2(bar_w, 30)
	ui["warning"].position = Vector2(0, h * 0.30)
	ui["warning"].size = Vector2(w, 56)
	# Round ability cluster: layout math is pure/tested in logic.gd.
	var layout := Logic.ability_button_layout(Vector2(w, h))
	for ability in layout.keys():
		var rect: Rect2 = layout[ability]
		var btn: Button = ui["ability_btns"][ability]
		btn.position = rect.position
		btn.size = rect.size
		var face := btn.get_child(0) as Label
		face.add_theme_font_size_override("font_size",
			22 if ability == "emp" else 18)
	var opanel: PanelContainer = ui["overlay_panel"]
	var ow := minf(520.0, w - 40.0)
	opanel.size = Vector2(ow, 0)
	opanel.position = Vector2((w - ow) / 2.0, h * 0.30)
	_apply_camera(0.0)


# ------------------------------------------------------------------ game flow
func _show_hangar() -> void:
	state = State.HANGAR
	_clear_entities()
	hangar_ship.visible = true
	player.visible = false
	ui["hangar"].visible = true
	ui["hud"].visible = false
	ui["overlay"].visible = false
	ui["hangar_high"].text = "Recorde: %d" % high_score
	audio.play_music("menu")


func start_run() -> void:
	Logic.reset_run(run)
	_clear_entities()
	warned_boss = false
	end_timer = -1.0
	fire_timer = 0.0
	invuln_timer = 0.0
	shield_timer = 0.0
	player_pos = Vector3(0, _plane_y(), 3.1)
	player_target = player_pos
	player.position = player_pos
	player.rotation = Vector3.ZERO
	player.visible = true
	hangar_ship.visible = false
	ui["hangar"].visible = false
	ui["overlay"].visible = false
	ui["hud"].visible = true
	ui["warning"].text = ""
	state = State.PLAYING
	audio.play_music("forest")
	_update_hud()


func _clear_entities() -> void:
	for list in [enemies, player_bullets, enemy_bullets, missiles, pickups, particles, floaters]:
		for e in list:
			if is_instance_valid(e.get("node")):
				e["node"].queue_free()
		list.clear()
	if not boss.is_empty() and is_instance_valid(boss.get("node")):
		boss["node"].queue_free()
	boss = {}
	ui["boss_bar"].visible = false
	ui["boss_name"].visible = false


func toggle_pause() -> void:
	if state == State.PLAYING:
		state = State.PAUSED
		_show_overlay("PAUSA", "Respire, piloto. A floresta espera.", "CONTINUAR",
			func() -> void:
				state = State.PLAYING
				ui["overlay"].visible = false)
	elif state == State.PAUSED:
		state = State.PLAYING
		ui["overlay"].visible = false


func _show_overlay(title: String, body: String, primary_text: String,
		primary_action: Callable) -> void:
	ui["overlay_title"].text = title
	ui["overlay_body"].text = body
	var primary: Button = ui["overlay_primary"]
	primary.text = primary_text
	for conn in primary.pressed.get_connections():
		primary.pressed.disconnect(conn["callable"])
	primary.pressed.connect(primary_action)
	ui["overlay"].visible = true
	_apply_responsive()


func _game_over() -> void:
	state = State.GAME_OVER
	audio.play_music("menu")
	_save_high_score()
	audio.play("big_explosion", -3.0)
	_show_overlay("MISSÃO ENCERRADA",
		"Pontos: %d   ·   Recorde: %d\nAbates: %d   ·   Moedas: %d" % [
			int(run["score"]), high_score, int(run["kills"]), int(run["coins"])],
		"TENTAR NOVAMENTE", start_run)


func _victory() -> void:
	state = State.VICTORY
	audio.play_music("menu")
	run["finished"] = true
	_save_high_score()
	_show_overlay("FLORESTA LIBERADA!",
		"O Iron Wolf caiu. Pontos: %d   ·   Recorde: %d\nAbates: %d   ·   Moedas: %d\n\n" % [
			int(run["score"]), high_score, int(run["kills"]), int(run["coins"])] +
		"Próximo mundo em breve, piloto.",
		"JOGAR NOVAMENTE", start_run)


func _save_high_score() -> void:
	if int(run["score"]) > high_score:
		high_score = int(run["score"])
		_save_profile()


func _load_profile() -> void:
	var cfg := ConfigFile.new()
	if cfg.load("user://profile.cfg") == OK:
		high_score = int(cfg.get_value("profile", "high_score", 0))
		sensitivity = clampf(float(cfg.get_value("options", "sensitivity", 1.0)), 0.6, 1.6)
		ui["muted"] = bool(cfg.get_value("options", "muted", false))
		var graphics := Quality.options_from_profile({
			"quality_mode": cfg.get_value("options", "quality_mode", Quality.MODE_AUTO),
			"altitude": cfg.get_value("options", "altitude", true),
		})
		quality_mode = graphics["quality_mode"]
		altitude_enabled = graphics["altitude"]


func _save_profile() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("profile", "high_score", high_score)
	cfg.set_value("options", "sensitivity", sensitivity)
	cfg.set_value("options", "muted", audio.muted if audio else false)
	var graphics := Quality.options_to_profile(quality_mode, altitude_enabled)
	cfg.set_value("options", "quality_mode", graphics["quality_mode"])
	cfg.set_value("options", "altitude", graphics["altitude"])
	cfg.save("user://profile.cfg")


# ---------------------------------------------------------------------- input
func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		match event.physical_keycode:
			KEY_Q:
				use_ability("emp")
			KEY_W:
				use_ability("shield")
			KEY_E:
				use_ability("missiles")
			KEY_P, KEY_ESCAPE:
				if state in [State.PLAYING, State.PAUSED]:
					toggle_pause()
			KEY_ENTER, KEY_KP_ENTER, KEY_SPACE:
				if state == State.HANGAR:
					start_run()
				elif state in [State.GAME_OVER, State.VICTORY]:
					start_run()
	if state != State.PLAYING:
		return
	if event is InputEventMouseMotion:
		pointer_active = true
		pointer_is_touch = false
		last_pointer_screen = event.position
		_pointer_to_target(event.position, false)
	elif event is InputEventScreenTouch:
		pointer_active = event.pressed
		pointer_is_touch = true
		last_pointer_screen = event.position
		if event.pressed:
			_pointer_to_target(event.position, true)
	elif event is InputEventScreenDrag:
		pointer_active = true
		pointer_is_touch = true
		# Relative drag: ship keeps its offset above the finger.
		var scale_factor := 0.011 * sensitivity
		player_target.x = clampf(player_target.x + event.relative.x * scale_factor,
			-Data.PLAYFIELD_HALF_WIDTH, Data.PLAYFIELD_HALF_WIDTH)
		player_target.z = clampf(player_target.z + event.relative.y * scale_factor,
			Data.PLAYER_Z_MIN, Data.PLAYER_Z_MAX)
		last_pointer_screen = event.position


func _pointer_to_target(screen_pos: Vector2, is_touch: bool) -> void:
	var origin := camera.project_ray_origin(screen_pos)
	var dir := camera.project_ray_normal(screen_pos)
	if absf(dir.y) < 0.0001:
		return
	var t := (_plane_y() - origin.y) / dir.y
	if t < 0.0:
		return
	var hit := origin + dir * t
	player_target.x = clampf(hit.x, -Data.PLAYFIELD_HALF_WIDTH, Data.PLAYFIELD_HALF_WIDTH)
	# Touch: fly above the finger so the ship is never hidden under it.
	var z_offset := -1.35 if is_touch else 0.0
	player_target.z = clampf(hit.z + z_offset, Data.PLAYER_Z_MIN, Data.PLAYER_Z_MAX)


func _keyboard_vector() -> Vector2:
	var v := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
		v.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
		v.x += 1.0
	# W is reserved for the shield (Q/W/E abilities), so keyboard flight is
	# A/S/D + arrow keys: no key ever does two jobs. See README.
	if Input.is_physical_key_pressed(KEY_UP):
		v.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
		v.y += 1.0
	var joy := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X),
		Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
	if joy.length() > 0.22:
		v += joy
	return v.limit_length(1.0)


# --------------------------------------------------------------------- update
func _process(delta: float) -> void:
	elapsed += delta
	camera_shake = maxf(0.0, camera_shake - delta * 1.8)
	_apply_camera(delta)
	var flash: ColorRect = ui["flash"]
	if flash.color.a > 0.0:
		flash.color.a = maxf(0.0, flash.color.a - delta * 1.6)
	_update_cloud_alpha(delta)
	_update_wind_streaks(delta)
	match state:
		State.HANGAR:
			_scroll_terrain(delta, 1.5 if altitude_enabled else 2.6)
			_scroll_clouds(delta, 5.2)
			hangar_ship.position.y = 0.85 + sin(elapsed * 1.6) * 0.10
			hangar_ship.rotation.y = sin(elapsed * 0.55) * 0.38
			hangar_ship.rotation.z = sin(elapsed * 0.8) * 0.05
		State.PLAYING:
			_scroll_terrain(delta,
				TERRAIN_SPEED_ALTITUDE if altitude_enabled else TERRAIN_SPEED)
			_scroll_clouds(delta, CLOUD_SPEED)
			_update_run(delta)
		State.GAME_OVER, State.VICTORY:
			_scroll_terrain(delta, 1.2)
			_scroll_clouds(delta, 2.0)
			_update_particles(delta)
			_update_floaters(delta)
	_update_smoke_and_shots()


func _update_run(delta: float) -> void:
	run["stage_time"] = float(run["stage_time"]) + delta
	if warning_timer > 0.0:
		warning_timer -= delta
		if warning_timer <= 0.0:
			ui["warning"].text = ""
	Logic.tick_cooldowns(run, delta)
	_spawn_due_waves()
	_update_player(delta)
	_update_enemies(delta)
	_update_boss(delta)
	_update_bullets(delta)
	_update_missiles(delta)
	_update_pickups(delta)
	_update_particles(delta)
	_update_floaters(delta)
	_collide()
	if end_timer > 0.0:
		end_timer -= delta
		if end_timer <= 0.0:
			if bool(run["boss_defeated"]):
				_victory()
			else:
				_game_over()
	_update_hud()


func _update_player(delta: float) -> void:
	var kb := _keyboard_vector()
	if kb.length() > 0.05:
		pointer_active = false
		player_target.x = clampf(player_target.x + kb.x * 8.6 * delta,
			-Data.PLAYFIELD_HALF_WIDTH, Data.PLAYFIELD_HALF_WIDTH)
		player_target.z = clampf(player_target.z + kb.y * 7.5 * delta,
			Data.PLAYER_Z_MIN, Data.PLAYER_Z_MAX)
	var previous_x := player_pos.x
	var follow := 1.0 - exp(-14.0 * delta * sensitivity)
	player_pos = player_pos.lerp(player_target, follow)
	player_pos.y = _plane_y() + sin(elapsed * 5.0) * 0.035
	player_vel_x = (player_pos.x - previous_x) / maxf(delta, 0.001)
	player.position = player_pos
	player.rotation.z = clampf(-player_vel_x * 0.055, -0.55, 0.55)
	player.rotation.y = clampf(-player_vel_x * 0.03, -0.3, 0.3)
	# Wingtip contrails (altitude pass): thin white vapor lines that
	# stretch behind the ship and sell speed + height.
	if altitude_enabled:
		contrail_timer -= delta
		if contrail_timer <= 0.0:
			contrail_timer = 0.035 / maxf(float(qsettings.get("contrail_rate", 0.85)), 0.05)
			for side in [-1.02, 1.02]:
				_spawn_particle(player_pos + Vector3(side, -0.02, 0.62),
					Vector3(side * 0.12, -0.16, 3.9), 1.20,
					Color(0.94, 0.97, 1.0), 0.11)
	# Engine trail.
	if rng.randf() < 0.75:
		_spawn_particle(player_pos + Vector3(rng.randf_range(-0.18, 0.18), -0.05, 0.95),
			Vector3(rng.randf_range(-0.2, 0.2), -0.4, 2.6), 0.34,
			Color(0.35, 0.85, 1.0), 0.11)
	# Auto-fire.
	fire_timer -= delta
	if fire_timer <= 0.0 and end_timer < 0.0:
		fire_timer = 0.115
		for offset in Logic.bullet_streams(int(run["power"])):
			_spawn_player_bullet(player_pos + Vector3(float(offset), 0.05, -0.95),
				Vector3(float(offset) * 1.5, 0, -19.5))
		audio.play("shoot", -16.0)
	# Timers / invulnerability blink.
	invuln_timer = maxf(0.0, invuln_timer - delta)
	shield_timer = maxf(0.0, shield_timer - delta)
	shield_bubble.visible = shield_timer > 0.0
	if shield_bubble.visible:
		var pulse := 1.0 + sin(elapsed * 9.0) * 0.05
		shield_bubble.scale = Vector3.ONE * pulse
	player.visible = invuln_timer <= 0.0 or invuln_timer > 10.0 or shield_timer > 0.0 or int(elapsed * 14.0) % 2 == 0


func _spawn_due_waves() -> void:
	var t := float(run["stage_time"])
	while int(run["wave_index"]) < Data.WAVES.size():
		var wave: Array = Data.WAVES[int(run["wave_index"])]
		if float(wave[0]) > t:
			break
		run["wave_index"] = int(run["wave_index"]) + 1
		var kind: String = wave[1]
		if kind == "boss":
			_spawn_boss()
			continue
		var offsets := Data.formation_offsets(String(wave[3]), int(wave[2]))
		for offset in offsets:
			var x := clampf(float(wave[4]) + offset.x,
				-Data.PLAYFIELD_HALF_WIDTH, Data.PLAYFIELD_HALF_WIDTH)
			_spawn_enemy(kind, Vector3(x, _plane_y(), Data.SPAWN_Z - offset.y))
	if not warned_boss and t >= Data.BOSS_TIME - 3.0:
		warned_boss = true
		ui["warning"].text = "⚠  IRON WOLF SE APROXIMA  ⚠"
		audio.play("warning", -8.0)
	if warned_boss and t >= Data.BOSS_TIME - 0.4:
		ui["warning"].text = ""


func _spawn_enemy(kind: String, pos: Vector3) -> void:
	var spec: Dictionary = Data.ENEMIES[kind]
	var node := Voxel.build_enemy(kind)
	node.position = pos
	add_child(node)
	_style_blob(node)
	enemies.append({
		"node": node, "kind": kind, "hp": float(spec["hp"]),
		"max_hp": float(spec["hp"]), "t": rng.randf_range(0.0, TAU),
		"base_x": pos.x, "fire": float(spec["fire_interval"]) * rng.randf_range(0.8, 1.3),
		"flash": 0.0, "entered": false,
	})


func _update_enemies(delta: float) -> void:
	for i in range(enemies.size() - 1, -1, -1):
		var e: Dictionary = enemies[i]
		var node: Node3D = e["node"]
		var spec: Dictionary = Data.ENEMIES[e["kind"]]
		e["t"] = float(e["t"]) + delta
		var pos := node.position
		match String(spec["pattern"]):
			"sine":
				pos.z += float(spec["speed"]) * delta
				pos.x = float(e["base_x"]) + sin(float(e["t"]) * 1.7) * 0.55
			"hover_strafe":
				if pos.z < -5.6:
					pos.z += float(spec["speed"]) * delta
				else:
					e["entered"] = true
					pos.x = float(e["base_x"]) + sin(float(e["t"]) * 0.9) * 1.15
					pos.z += sin(float(e["t"]) * 1.3) * 0.25 * delta
			"dive":
				var steer := clampf(player_pos.x - pos.x, -1.0, 1.0)
				pos.x += steer * 1.55 * delta
				pos.z += float(spec["speed"]) * (1.25 if pos.z > -6.0 else 1.0) * delta
				node.rotation.z = -steer * 0.4
			"slow_advance":
				pos.z += float(spec["speed"]) * delta
				pos.x = float(e["base_x"]) + sin(float(e["t"]) * 0.55) * 0.8
		pos.y = _plane_y() + sin(float(e["t"]) * 3.2) * 0.05
		node.position = pos
		e["flash"] = maxf(0.0, float(e["flash"]) - delta)
		var s := 1.0 + float(e["flash"]) * 0.9
		node.scale = Vector3.ONE * s
		# Firing: aimed, slow and readable. No bullet spam in the opening.
		if float(spec["fire_interval"]) > 0.0 and pos.z > -11.0 and pos.z < 2.0:
			e["fire"] = float(e["fire"]) - delta
			if float(e["fire"]) <= 0.0:
				e["fire"] = float(spec["fire_interval"]) * rng.randf_range(0.9, 1.15)
				if e["kind"] == "heavy":
					for spread in [-0.32, 0.0, 0.32]:
						_fire_enemy_bullet(pos + Vector3(0, 0, 0.8), spread, 4.2)
				else:
					_fire_enemy_bullet(pos + Vector3(0, 0, 0.7), 0.0, 5.0)
		if pos.z > Data.DESPAWN_Z:
			node.queue_free()
			enemies.remove_at(i)


func _fire_enemy_bullet(from: Vector3, spread: float, speed: float) -> void:
	var dir := (player_pos - from)
	dir.y = 0.0
	dir = dir.normalized().rotated(Vector3.UP, spread)
	_spawn_enemy_bullet(from, dir * speed)


# ----------------------------------------------------------------- projectiles
func _bullet_node(enemy: bool) -> Node3D:
	## Pooled bullet visuals. Enemy bullets are warm magenta-red with a white
	## core — a color family that never appears in the forest scenery.
	for entry in bullet_pool:
		if not entry["in_use"] and entry["enemy"] == enemy:
			entry["in_use"] = true
			entry["node"].visible = true
			return entry["node"]
	var node := Node3D.new()
	if enemy:
		Voxel.box(node, Vector3.ZERO, Vector3(0.20, 0.20, 0.20), Color(1.0, 0.16, 0.42), 1.5)
		Voxel.box(node, Vector3.ZERO, Vector3(0.10, 0.10, 0.10), Color(1, 1, 1), 2.2)
	else:
		Voxel.box(node, Vector3.ZERO, Vector3(0.11, 0.11, 0.44), Color(1.0, 0.82, 0.22), 2.0)
		Voxel.box(node, Vector3(0, 0, 0.16), Vector3(0.06, 0.06, 0.18), Color(1.0, 0.97, 0.85), 1.8)
	add_child(node)
	bullet_pool.append({"node": node, "enemy": enemy, "in_use": true})
	return node


func _release_bullet(node: Node3D) -> void:
	for entry in bullet_pool:
		if entry["node"] == node:
			entry["in_use"] = false
			node.visible = false
			return
	node.queue_free()


func _spawn_player_bullet(pos: Vector3, vel: Vector3) -> void:
	if player_bullets.size() > 160:
		return
	var node := _bullet_node(false)
	node.position = pos
	player_bullets.append({"node": node, "vel": vel})


func _spawn_enemy_bullet(pos: Vector3, vel: Vector3) -> void:
	if enemy_bullets.size() > 260:
		return
	var node := _bullet_node(true)
	node.position = pos
	enemy_bullets.append({"node": node, "vel": vel})


func _update_bullets(delta: float) -> void:
	for i in range(player_bullets.size() - 1, -1, -1):
		var b: Dictionary = player_bullets[i]
		b["node"].position += b["vel"] * delta
		if b["node"].position.z < -17.0 or absf(b["node"].position.x) > 8.0:
			_release_bullet(b["node"])
			player_bullets.remove_at(i)
	for i in range(enemy_bullets.size() - 1, -1, -1):
		var b: Dictionary = enemy_bullets[i]
		b["node"].position += b["vel"] * delta
		b["node"].rotation.y += delta * 6.0
		var p: Vector3 = b["node"].position
		if p.z > 8.5 or p.z < -18.0 or absf(p.x) > 8.5:
			_release_bullet(b["node"])
			enemy_bullets.remove_at(i)


func _update_missiles(delta: float) -> void:
	for i in range(missiles.size() - 1, -1, -1):
		var m: Dictionary = missiles[i]
		var node: Node3D = m["node"]
		var target := _nearest_target(node.position)
		var vel: Vector3 = m["vel"]
		if target != Vector3.INF:
			var desired := (target - node.position).normalized() * 11.0
			vel = vel.lerp(desired, 1.0 - exp(-4.5 * delta))
		m["vel"] = vel
		node.position += vel * delta
		node.look_at(node.position + vel, Vector3.UP)
		if rng.randf() < 0.8:
			_spawn_particle(node.position + Vector3(0, 0, 0.25),
				Vector3(rng.randf_range(-0.3, 0.3), rng.randf_range(-0.3, 0.3), 1.2),
				0.4, Color(1.0, 0.72, 0.30), 0.10)
		m["life"] = float(m["life"]) - delta
		if float(m["life"]) <= 0.0 or node.position.z < -17.0:
			node.queue_free()
			missiles.remove_at(i)


func _nearest_target(from: Vector3) -> Vector3:
	var best := Vector3.INF
	var best_dist := 1e9
	for e in enemies:
		var d := from.distance_squared_to(e["node"].position)
		if d < best_dist:
			best_dist = d
			best = e["node"].position
	if not boss.is_empty():
		var d := from.distance_squared_to(boss["node"].position)
		if d < best_dist:
			best = boss["node"].position
	return best


# -------------------------------------------------------------------- pickups
func _spawn_pickup(kind: String, pos: Vector3) -> void:
	var node := Node3D.new()
	match kind:
		"coin":
			Voxel.box(node, Vector3.ZERO, Vector3(0.30, 0.30, 0.10), Color(1.0, 0.80, 0.22), 1.1)
			Voxel.box(node, Vector3.ZERO, Vector3(0.16, 0.16, 0.13), Color(1.0, 0.92, 0.55), 1.3)
		"power":
			Voxel.box(node, Vector3.ZERO, Vector3(0.46, 0.46, 0.46), Color(0.16, 0.85, 0.45), 0.9)
			Voxel.box(node, Vector3(0, 0, 0.20), Vector3(0.14, 0.34, 0.12), Color(1, 1, 1), 1.4)
			Voxel.box(node, Vector3(0, 0.10, 0.20), Vector3(0.30, 0.13, 0.12), Color(1, 1, 1), 1.4)
		"heal":
			Voxel.box(node, Vector3.ZERO, Vector3(0.46, 0.46, 0.46), Color(0.96, 0.96, 0.98), 0.5)
			Voxel.box(node, Vector3(0, 0, 0.20), Vector3(0.14, 0.36, 0.12), Color(0.95, 0.22, 0.30), 1.0)
			Voxel.box(node, Vector3(0, 0, 0.20), Vector3(0.36, 0.14, 0.12), Color(0.95, 0.22, 0.30), 1.0)
	node.position = pos
	add_child(node)
	pickups.append({"node": node, "kind": kind, "t": rng.randf_range(0, TAU)})


func _update_pickups(delta: float) -> void:
	for i in range(pickups.size() - 1, -1, -1):
		var p: Dictionary = pickups[i]
		var node: Node3D = p["node"]
		p["t"] = float(p["t"]) + delta
		node.rotation.y += delta * 3.4
		var to_player := player_pos - node.position
		if to_player.length() < 2.3:
			node.position += to_player.normalized() * 7.5 * delta
		else:
			node.position.z += 2.1 * delta
		node.position.y = _plane_y() + sin(float(p["t"]) * 4.0) * 0.09
		if node.position.z > Data.DESPAWN_Z:
			node.queue_free()
			pickups.remove_at(i)


# ------------------------------------------------------------------ particles
func _spawn_particle(pos: Vector3, vel: Vector3, life: float, color: Color,
		size: float) -> void:
	if particles.size() >= int(MAX_PARTICLES * float(qsettings.get("particle_factor", 1.0))):
		return
	var node := Node3D.new()
	Voxel.box(node, Vector3.ZERO, Vector3.ONE * size, color, 1.1)
	node.position = pos
	add_child(node)
	particles.append({"node": node, "vel": vel, "life": life, "max_life": life,
		"size": size})


func _explode(pos: Vector3, color: Color, count: int, speed: float = 3.4) -> void:
	for i in count:
		var dir := Vector3(rng.randf_range(-1, 1), rng.randf_range(-0.4, 1.0),
			rng.randf_range(-1, 1)).normalized()
		_spawn_particle(pos, dir * speed * rng.randf_range(0.35, 1.0),
			rng.randf_range(0.35, 0.8), color, rng.randf_range(0.09, 0.22))


func _update_particles(delta: float) -> void:
	for i in range(particles.size() - 1, -1, -1):
		var p: Dictionary = particles[i]
		p["life"] = float(p["life"]) - delta
		if float(p["life"]) <= 0.0:
			p["node"].queue_free()
			particles.remove_at(i)
			continue
		var vel: Vector3 = p["vel"]
		vel.y -= 3.2 * delta
		p["vel"] = vel
		p["node"].position += vel * delta
		p["node"].rotation += Vector3(delta * 5.0, delta * 7.0, 0)
		var ratio := float(p["life"]) / float(p["max_life"])
		p["node"].scale = Vector3.ONE * maxf(ratio, 0.05)


func _spawn_floater(pos: Vector3, text: String, color: Color) -> void:
	if floaters.size() >= MAX_FLOATERS:
		return
	var label := Label3D.new()
	label.text = text
	label.font_size = 64
	label.pixel_size = 0.006
	label.modulate = color
	label.outline_size = 10
	label.outline_modulate = Color(0, 0, 0, 0.75)
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.position = pos + Vector3(0, 0.55, 0)
	add_child(label)
	floaters.append({"node": label, "life": 0.85})


func _update_floaters(delta: float) -> void:
	for i in range(floaters.size() - 1, -1, -1):
		var f: Dictionary = floaters[i]
		f["life"] = float(f["life"]) - delta
		if float(f["life"]) <= 0.0:
			f["node"].queue_free()
			floaters.remove_at(i)
			continue
		f["node"].position.y += delta * 1.15
		f["node"].position.z += delta * 1.4
		var c: Color = f["node"].modulate
		c.a = clampf(float(f["life"]) / 0.85, 0.0, 1.0)
		f["node"].modulate = c


# ------------------------------------------------------------------ abilities
func use_ability(ability: String) -> void:
	if state != State.PLAYING or end_timer > 0.0:
		return
	if not Logic.trigger_ability(run, ability):
		return
	match ability:
		"emp":
			audio.play("emp", -7.0)
			camera_shake = maxf(camera_shake, 0.10)
			for b in enemy_bullets:
				_explode(b["node"].position, Color(0.45, 0.90, 1.0), 2, 1.6)
				_release_bullet(b["node"])
			enemy_bullets.clear()
			_spawn_floater(player_pos, "EMP!", Color(0.55, 0.95, 1.0))
			for i in 26:
				var angle := TAU * float(i) / 26.0
				_spawn_particle(player_pos,
					Vector3(cos(angle), 0.15, sin(angle)) * 8.5, 0.55,
					Color(0.45, 0.90, 1.0), 0.14)
		"shield":
			audio.play("shield", -8.0)
			shield_timer = 3.0
			_spawn_floater(player_pos, "ESCUDO", Color(0.55, 0.95, 1.0))
		"missiles":
			audio.play("missile", -8.0)
			for i in 6:
				var node := Node3D.new()
				Voxel.box(node, Vector3.ZERO, Vector3(0.15, 0.15, 0.52), Color(0.92, 0.94, 0.97))
				Voxel.box(node, Vector3(0, 0, -0.32), Vector3(0.11, 0.11, 0.18), Color(0.95, 0.35, 0.20), 0.8)
				Voxel.box(node, Vector3(0, 0.10, 0.20), Vector3(0.30, 0.05, 0.18), Color(0.95, 0.62, 0.10))
				node.position = player_pos + Vector3((float(i) - 2.5) * 0.34, 0, 0.2)
				add_child(node)
				missiles.append({"node": node, "life": 4.5,
					"vel": Vector3((float(i) - 2.5) * 1.7, 0, -6.5)})
	_update_hud()


# ----------------------------------------------------------------------- boss
func _spawn_boss() -> void:
	if run["boss_spawned"]:
		return
	run["boss_spawned"] = true
	var node := Voxel.build_boss()
	node.set_meta("alt_offset", 0.25)
	node.position = Vector3(0, _plane_y() + 0.25, -13.5)
	add_child(node)
	_style_blob(node)
	boss = {
		"node": node, "hp": float(Data.BOSS["hp"]), "max_hp": float(Data.BOSS["hp"]),
		"t": 0.0, "attack": 1.6, "pattern": 0, "burst": 0, "burst_timer": 0.0,
		"flash": 0.0, "enraged": false, "summon": 6.0,
	}
	audio.play_music("boss")
	ui["boss_bar"].visible = true
	ui["boss_name"].visible = true
	ui["boss_name"].text = "🐺 " + String(Data.BOSS["name"])


func _update_boss(delta: float) -> void:
	if boss.is_empty():
		return
	var node: Node3D = boss["node"]
	boss["t"] = float(boss["t"]) + delta
	var t := float(boss["t"])
	var enraged: bool = boss["enraged"]
	if node.position.z < float(Data.BOSS["hover_z"]):
		node.position.z += 2.2 * delta
	else:
		node.position.x = sin(t * (0.62 if enraged else 0.45)) * 2.35
		node.position.z = float(Data.BOSS["hover_z"]) + sin(t * 0.9) * 0.35
	node.position.y = _plane_y() + 0.25 + sin(t * 2.2) * 0.07
	node.rotation.z = sin(t * 0.45) * -0.05
	boss["flash"] = maxf(0.0, float(boss["flash"]) - delta)
	node.scale = Vector3.ONE * (1.0 + float(boss["flash"]) * 0.55)
	if not enraged and Logic.boss_is_enraged(float(boss["hp"]), float(boss["max_hp"])):
		boss["enraged"] = true
		enraged = true
		ui["boss_name"].text = "🐺 IRON WOLF — FÚRIA!"
		ui["warning"].text = "⚠ FÚRIA ⚠"
		audio.play("warning", -8.0)
		_explode(node.position, Color(1.0, 0.45, 0.20), 34, 4.6)
	if ui["warning"].text == "⚠ FÚRIA ⚠" and t > 0.0:
		pass
	# Burst shots in progress.
	if int(boss["burst"]) > 0:
		boss["burst_timer"] = float(boss["burst_timer"]) - delta
		if float(boss["burst_timer"]) <= 0.0:
			boss["burst"] = int(boss["burst"]) - 1
			boss["burst_timer"] = 0.16
			for side in [-1.55, 1.55]:
				_fire_enemy_bullet(node.position + Vector3(side, 0, 1.0), 0.0, 5.5)
	# Pattern cycle: aimed bursts -> fan -> (rage) radial ring.
	boss["attack"] = float(boss["attack"]) - delta
	if float(boss["attack"]) <= 0.0 and node.position.z > -9.5:
		var pattern := int(boss["pattern"]) % (3 if enraged else 2)
		boss["pattern"] = int(boss["pattern"]) + 1
		match pattern:
			0:
				boss["burst"] = 3 if enraged else 2
				boss["burst_timer"] = 0.0
				boss["attack"] = 2.3 if enraged else 2.8
			1:
				var count := 9 if enraged else 7
				for i in count:
					var spread := lerpf(-0.55, 0.55, float(i) / float(count - 1))
					_fire_enemy_bullet(node.position + Vector3(0, 0, 1.25), spread, 4.6)
				boss["attack"] = 2.6 if enraged else 3.2
			2:
				for i in 18:
					var angle := TAU * float(i) / 18.0 + t
					_spawn_enemy_bullet(node.position + Vector3(0, 0, 0.6),
						Vector3(sin(angle), 0, cos(angle)) * 3.6)
				boss["attack"] = 3.0
	if enraged:
		boss["summon"] = float(boss["summon"]) - delta
		if float(boss["summon"]) <= 0.0:
			boss["summon"] = 7.0
			_spawn_enemy("drone", node.position + Vector3(-2.6, 0, -0.5))
			_spawn_enemy("drone", node.position + Vector3(2.6, 0, -0.5))
	ui["boss_bar"].value = 100.0 * float(boss["hp"]) / float(boss["max_hp"])


func _damage_boss(amount: float) -> void:
	if boss.is_empty():
		return
	boss["hp"] = float(boss["hp"]) - amount
	boss["flash"] = 0.10
	if float(boss["hp"]) <= 0.0:
		var pos: Vector3 = boss["node"].position
		_explode(pos, Color(1.0, 0.62, 0.22), 70, 5.6)
		_explode(pos, Color(0.75, 0.82, 0.90), 40, 4.2)
		camera_shake = 0.32
		audio.play("big_explosion", -3.0)
		var gained := Logic.add_score(run, "boss")
		_spawn_floater(pos, "+%d" % gained, Color(1.0, 0.85, 0.40))
		for i in 10:
			_spawn_pickup("coin", pos + Vector3(rng.randf_range(-1.6, 1.6), 0,
				rng.randf_range(-0.6, 0.9)))
		boss["node"].queue_free()
		boss = {}
		run["boss_defeated"] = true
		ui["boss_bar"].visible = false
		ui["boss_name"].visible = false
		for b in enemy_bullets:
			_release_bullet(b["node"])
		enemy_bullets.clear()
		end_timer = 1.6


# ------------------------------------------------------------------ collisions
func _flat_dist(a: Vector3, b: Vector3) -> float:
	return Vector2(a.x - b.x, a.z - b.z).length()


func _collide() -> void:
	# Player bullets vs enemies / boss.
	for i in range(player_bullets.size() - 1, -1, -1):
		var b: Dictionary = player_bullets[i]
		var bp: Vector3 = b["node"].position
		var consumed := false
		for j in range(enemies.size() - 1, -1, -1):
			var e: Dictionary = enemies[j]
			var radius := float(Data.ENEMIES[e["kind"]]["radius"])
			if _flat_dist(bp, e["node"].position) < radius + 0.14:
				consumed = true
				_damage_enemy(j, 1.0)
				break
		if not consumed and not boss.is_empty():
			if _flat_dist(bp, boss["node"].position) < float(Data.BOSS["radius"]):
				consumed = true
				_damage_boss(1.0)
				_spawn_particle(bp, Vector3(0, 0.8, 1.2), 0.25, Color(1.0, 0.8, 0.4), 0.10)
		if consumed:
			_release_bullet(b["node"])
			player_bullets.remove_at(i)
	# Missiles vs enemies / boss (area damage).
	for i in range(missiles.size() - 1, -1, -1):
		var m: Dictionary = missiles[i]
		var mp: Vector3 = m["node"].position
		var hit := false
		for j in range(enemies.size() - 1, -1, -1):
			if _flat_dist(mp, enemies[j]["node"].position) < 0.85:
				_damage_enemy(j, 4.0)
				hit = true
				break
		if not hit and not boss.is_empty() and _flat_dist(mp, boss["node"].position) < 1.8:
			_damage_boss(5.0)
			hit = true
		if hit:
			_explode(mp, Color(1.0, 0.66, 0.28), 14, 3.6)
			audio.play("explosion", -10.0)
			m["node"].queue_free()
			missiles.remove_at(i)
	# Enemy bullets vs player (small central hitbox: bullet-hell fair).
	if end_timer < 0.0:
		for i in range(enemy_bullets.size() - 1, -1, -1):
			var b: Dictionary = enemy_bullets[i]
			if _flat_dist(b["node"].position, player_pos) < PLAYER_HITBOX + 0.10:
				_release_bullet(b["node"])
				enemy_bullets.remove_at(i)
				_damage_player()
				break
		# Enemy bodies vs player.
		for j in range(enemies.size() - 1, -1, -1):
			var e: Dictionary = enemies[j]
			var radius := float(Data.ENEMIES[e["kind"]]["radius"])
			if _flat_dist(e["node"].position, player_pos) < radius + 0.30:
				_kill_enemy(j, false)
				_damage_player()
				break
	# Pickups.
	for i in range(pickups.size() - 1, -1, -1):
		var p: Dictionary = pickups[i]
		if _flat_dist(p["node"].position, player_pos) < 0.78:
			_collect_pickup(p["kind"], p["node"].position)
			p["node"].queue_free()
			pickups.remove_at(i)


func _damage_enemy(index: int, amount: float) -> void:
	var e: Dictionary = enemies[index]
	e["hp"] = float(e["hp"]) - amount
	e["flash"] = 0.12
	audio.play("enemy_hit", -18.0)
	if float(e["hp"]) <= 0.0:
		_kill_enemy(index, true)


func _kill_enemy(index: int, award: bool) -> void:
	var e: Dictionary = enemies[index]
	var pos: Vector3 = e["node"].position
	var kind: String = e["kind"]
	_explode(pos, Color(1.0, 0.62, 0.26), 16 if kind != "heavy" else 34, 3.8)
	audio.play("explosion", -11.0)
	if award:
		var gained := Logic.add_score(run, kind)
		_spawn_floater(pos, "+%d" % gained, Color(1.0, 0.92, 0.60))
		var coin_count := int(Data.ENEMIES[kind]["coins"])
		for i in coin_count:
			_spawn_pickup("coin", pos + Vector3(rng.randf_range(-0.5, 0.5), 0,
				rng.randf_range(-0.4, 0.5)))
		if kind == "carrier":
			_spawn_pickup("power", pos)
		elif kind == "heavy" and int(run["hearts"]) < Logic.MAX_HEARTS:
			_spawn_pickup("heal", pos)
	e["node"].queue_free()
	enemies.remove_at(index)


func _damage_player() -> void:
	if invuln_timer > 0.0 or shield_timer > 0.0 or end_timer > 0.0:
		if shield_timer > 0.0:
			audio.play("shield", -14.0)
		return
	invuln_timer = 1.4
	camera_shake = 0.24
	ui["flash"].color.a = 0.34
	audio.play("hurt", -6.0)
	_explode(player_pos, Color(0.45, 0.85, 1.0), 20, 3.6)
	var dead := Logic.apply_damage(run)
	_spawn_floater(player_pos, "DANO!", Color(1.0, 0.45, 0.45))
	if dead:
		_explode(player_pos, Color(0.9, 0.95, 1.0), 46, 5.0)
		player.visible = false
		end_timer = 1.3
	_update_hud()


func _collect_pickup(kind: String, pos: Vector3) -> void:
	match kind:
		"coin":
			run["coins"] = int(run["coins"]) + 1
			run["score"] = int(run["score"]) + 10
			audio.play("coin", -16.0)
		"power":
			var leveled := Logic.apply_power_up(run)
			audio.play("pickup", -8.0)
			_spawn_floater(pos, "POWER UP! Lv %d" % int(run["power"]) if leveled else "+250",
				Color(0.45, 1.0, 0.62))
		"heal":
			var healed := Logic.apply_heal(run)
			audio.play("pickup", -8.0)
			_spawn_floater(pos, "+1 VIDA" if healed else "+250", Color(1.0, 0.62, 0.68))
	_update_hud()


# ------------------------------------------------------------------------ HUD
func _update_hud() -> void:
	if not ui.has("score"):
		return
	ui["score"].text = "PONTOS %06d" % int(run["score"])
	var hearts := ""
	for i in int(run["hearts"]):
		hearts += "♥"
	ui["hearts"].text = "VIDAS " + (hearts if hearts != "" else "—")
	ui["power"].text = "POWER Lv %d   🪙 %d" % [int(run["power"]), int(run["coins"])]
	for ability in ["emp", "shield", "missiles"]:
		var b: Button = ui["ability_btns"][ability]
		var cd := float(run["cooldowns"].get(ability, 0.0))
		var total := float(Logic.ABILITIES[ability]["cooldown"])
		var ring: CooldownRing = ui["ability_rings"][ability]
		ring.fraction = clampf(cd / total, 0.0, 1.0)
		ring.queue_redraw()
		var cd_label: Label = ui["ability_cd"][ability]
		cd_label.text = "%.0f" % ceil(cd) if cd > 0.0 else ""
		# Dim while recharging, full glow when ready. Button stays
		# enabled so colors survive; logic rejects early triggers.
		b.modulate = Color(0.62, 0.68, 0.74, 0.9) if cd > 0.0 else Color.WHITE


# ------------------------------------------------------- smoke test / captures
## Headless/automated validation hooks (not part of normal play):
##   godot --headless --path game -- --smoke
##   xvfb-run godot --path game --resolution 720x1280 -- --shots=/tmp/ev
func _update_smoke_and_shots() -> void:
	if smoke_mode:
		var t := Time.get_ticks_msec() - smoke_started_ms
		match smoke_step:
			0:
				if t > 700:
					smoke_step = 1
					start_run()
					invuln_timer = 999.0
					print("[smoke] run started, score=", run["score"],
						" tier=", quality_tier, " altitude=", altitude_enabled,
						" cloud_factor_boss=", Quality.cloud_opacity_factor(true, 60))
			1:
				if t > 2600:
					smoke_step = 2
					use_ability("emp")
					use_ability("shield")
					use_ability("missiles")
					_spawn_pickup("power", player_pos)
					print("[smoke] abilities fired, enemies=", enemies.size(),
						" bullets=", player_bullets.size())
			2:
				if t > 3800:
					smoke_step = 3
					run["stage_time"] = Data.BOSS_TIME
					run["wave_index"] = Data.WAVES.size() - 1
					_spawn_due_waves()
					print("[smoke] boss spawned=", not boss.is_empty())
			3:
				if t > 5200:
					smoke_step = 4
					_damage_boss(99999.0)
					print("[smoke] boss defeated=", run["boss_defeated"],
						" score=", run["score"])
			4:
				if state == State.VICTORY:
					smoke_step = 5
					start_run()
					invuln_timer = 999.0
					var ok: bool = int(run["score"]) == 0 \
						and int(run["hearts"]) == Logic.START_HEARTS \
						and int(run["power"]) == 1 and int(run["coins"]) == 0
					print("[smoke] retry reset ok=", ok, " score=", run["score"])
					print("SMOKE PASS" if ok else "SMOKE FAIL")
					get_tree().quit(0 if ok else 1)
				elif t > 22000: # software rendering (Xvfb) dilates game time
					print("SMOKE FAIL: victory never reached, state=", state)
					get_tree().quit(1)
	if shots_prefix != "":
		var t2 := Time.get_ticks_msec() - shots_started_ms
		match shots_step:
			0:
				if t2 > 1100:
					shots_step = 1
					_capture(shots_prefix + "-hangar.png")
			1:
				if t2 > 1700:
					shots_step = 2
					start_run()
					invuln_timer = 999.0
					player_target = Vector3(-1.4, _plane_y(), 2.6)
			2:
				if t2 > 9800:
					shots_step = 3
					_capture(shots_prefix + "-gameplay.png")
			3:
				if t2 > 10400:
					shots_step = 4
					run["stage_time"] = Data.BOSS_TIME
					run["wave_index"] = Data.WAVES.size() - 1
					_spawn_due_waves()
					player_target = Vector3(1.2, _plane_y(), 3.0)
			4:
				if t2 > 12600:
					shots_step = 5
					# Dense bullet-hell moment over the clouds: radial ring
					# + fan, to prove no bullet hides behind a cloud.
					if not boss.is_empty():
						# Software rendering runs game-time slower than real
						# time: place the boss at hover and pre-expand the
						# ring so the capture shows a true dense pattern.
						boss["node"].position = Vector3(0, _plane_y() + 0.25,
							float(Data.BOSS["hover_z"]))
						var bp: Vector3 = boss["node"].position
						for i in 36:
							var angle := TAU * float(i) / 36.0
							_spawn_enemy_bullet(bp + Vector3(sin(angle), 0, cos(angle)) * 1.9,
								Vector3(sin(angle), 0, cos(angle)) * 3.0)
						for i in 11:
							var spread := lerpf(-0.6, 0.6, float(i) / 10.0)
							_fire_enemy_bullet(bp + Vector3(0, 0, 1.25), spread, 3.9)
					print("[shots] dense bullets=", enemy_bullets.size(),
						" cloud_alpha=", cloud_alpha_current,
						" bullet_visible=", enemy_bullets[0]["node"].visible if enemy_bullets.size() > 0 else false,
						" bullet_children=", enemy_bullets[0]["node"].get_child_count() if enemy_bullets.size() > 0 else -1,
						" bullet_scale=", enemy_bullets[0]["node"].scale if enemy_bullets.size() > 0 else Vector3.ZERO,
						" boss_pos=", boss["node"].position if not boss.is_empty() else Vector3.ZERO)
			5:
				if t2 > 13100:
					shots_step = 6
					print("[shots] at dense capture bullets=", enemy_bullets.size(),
						" first=", enemy_bullets[0]["node"].position if enemy_bullets.size() > 0 else Vector3.ZERO,
						" cloud_alpha=", cloud_alpha_current,
						" bullet_visible=", enemy_bullets[0]["node"].visible if enemy_bullets.size() > 0 else false,
						" bullet_children=", enemy_bullets[0]["node"].get_child_count() if enemy_bullets.size() > 0 else -1,
						" bullet_scale=", enemy_bullets[0]["node"].scale if enemy_bullets.size() > 0 else Vector3.ZERO,
						" boss_pos=", boss["node"].position if not boss.is_empty() else Vector3.ZERO)
					_capture(shots_prefix + "-boss-dense.png")
			6:
				if t2 > 14600:
					shots_step = 7
					_capture(shots_prefix + "-boss.png")
			7:
				if t2 > 15600:
					print("[shots] done")
					get_tree().quit(0)


func _capture(path: String) -> void:
	await RenderingServer.frame_post_draw
	var image := get_viewport().get_texture().get_image()
	var err := image.save_png(path)
	print("[shots] ", path, " err=", err, " size=", image.get_size())
