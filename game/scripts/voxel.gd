class_name EVVoxel
extends RefCounted

## Procedural voxel models built from colored boxes. No binary assets:
## every ship, enemy, boss and scenery piece is assembled here in code,
## sharing one unit BoxMesh and a small material cache.

static var _unit_mesh: BoxMesh = null
static var _materials: Dictionary = {}
static var _shadow_texture: GradientTexture2D = null

## Set by main.gd from the quality tier before building scenery.
## fake_ao: contact-shadow discs under trees/rocks/tower (Compatibility
## renderer has no SSAO, so this is the ambient-occlusion fake).
## cast_default: builders of solid objects turn it on so the Alto tier's
## directional light casts real shadows; ground/clouds/bullets never cast.
static var fake_ao_enabled := true
static var cast_default := false


static func _mesh() -> BoxMesh:
	if _unit_mesh == null:
		_unit_mesh = BoxMesh.new()
		_unit_mesh.size = Vector3.ONE
	return _unit_mesh


static func material(color: Color, emission: float = 0.0, alpha: float = 1.0) -> StandardMaterial3D:
	var key := "%s|%.2f|%.2f" % [color.to_html(), emission, alpha]
	if _materials.has(key):
		return _materials[key]
	var mat := StandardMaterial3D.new()
	var c := color
	c.a = alpha
	mat.albedo_color = c
	mat.roughness = 0.72
	mat.metallic = 0.05
	if emission > 0.0:
		mat.emission_enabled = true
		mat.emission = color
		mat.emission_energy_multiplier = emission
	if alpha < 1.0:
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_materials[key] = mat
	return mat


static func box(parent: Node3D, pos: Vector3, size: Vector3, color: Color,
		emission: float = 0.0, alpha: float = 1.0) -> MeshInstance3D:
	var inst := MeshInstance3D.new()
	inst.mesh = _mesh()
	inst.position = pos
	inst.scale = size
	inst.material_override = material(color, emission, alpha)
	inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if cast_default \
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(inst)
	return inst


static func _soft_disc_texture() -> GradientTexture2D:
	if _shadow_texture == null:
		var gradient := Gradient.new()
		gradient.set_color(0, Color(0.01, 0.03, 0.02, 1.0))
		gradient.set_color(1, Color(0.01, 0.03, 0.02, 0.0))
		_shadow_texture = GradientTexture2D.new()
		_shadow_texture.gradient = gradient
		_shadow_texture.fill = GradientTexture2D.FILL_RADIAL
		_shadow_texture.fill_from = Vector2(0.5, 0.5)
		_shadow_texture.fill_to = Vector2(0.5, 0.0)
		_shadow_texture.width = 128
		_shadow_texture.height = 128
	return _shadow_texture


static func soft_disc(parent: Node3D, pos: Vector3, radius: float,
		alpha: float, disc_name: String = "") -> MeshInstance3D:
	## Radial-gradient dark ellipse lying on the ground: blurred contact
	## shadow. Used as flying-unit blob shadow (altitude cue) and as fake
	## ambient occlusion under scenery.
	var inst := MeshInstance3D.new()
	if disc_name != "":
		inst.name = disc_name
	var quad := QuadMesh.new()
	quad.size = Vector2(2.0, 2.0)
	inst.mesh = quad
	inst.rotation_degrees = Vector3(-90, 0, 0)
	inst.position = pos
	inst.scale = Vector3(radius, radius * 0.75, 1.0)
	var mat := StandardMaterial3D.new()
	mat.albedo_texture = _soft_disc_texture()
	mat.albedo_color = Color(1, 1, 1, alpha)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.no_depth_test = false
	inst.material_override = mat
	inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	inst.set_meta("base_alpha", alpha)
	parent.add_child(inst)
	return inst


static func blob_shadow(parent: Node3D, radius: float, y: float = -1.16,
		alpha: float = 0.30) -> void:
	## Altitude pass: smaller, fainter, more offset than the slice version —
	## the gap between ship and shadow is what sells height. Named so
	## main.gd can restyle it for the A/B altitude toggle.
	var disc := soft_disc(parent, Vector3(0.38, y, 0.46), radius, alpha, "BlobShadow")
	disc.set_meta("base_radius", radius)


static func contact_shadow(parent: Node3D, radius: float) -> void:
	## Fake AO pool under scenery (Alto tier only, gated by fake_ao_enabled).
	if fake_ao_enabled:
		soft_disc(parent, Vector3(0.10, 0.035, 0.12), radius, 0.42)


# ---------------------------------------------------------------- player ship
static func build_player(shadow_y: float = -1.16, shadow_alpha: float = 0.30) -> Node3D:
	# No directional cast: the offset blob shadow is the altitude cue.
	## "Vanguard" — original voxel fighter, nose toward -Z.
	## White/blue hull, cyan canopy and engines, gold wingtips: readable
	## against the desaturated forest at any size.
	
	var ship := Node3D.new()
	var hull := Color(0.88, 0.93, 0.98)
	var blue := Color(0.08, 0.34, 0.74)
	var dark := Color(0.10, 0.16, 0.26)
	var cyan := Color(0.30, 0.90, 1.0)
	var gold := Color(0.98, 0.72, 0.20)

	# Fuselage, stepped toward the nose.
	box(ship, Vector3(0, 0, 0.28), Vector3(0.34, 0.26, 0.85), hull)
	box(ship, Vector3(0, 0.02, -0.32), Vector3(0.26, 0.22, 0.45), hull)
	box(ship, Vector3(0, 0.0, -0.68), Vector3(0.15, 0.15, 0.34), blue)
	box(ship, Vector3(0, 0.0, -0.92), Vector3(0.07, 0.08, 0.20), gold)
	# Canopy.
	box(ship, Vector3(0, 0.19, -0.18), Vector3(0.20, 0.14, 0.42), cyan, 0.85)
	box(ship, Vector3(0, 0.16, 0.18), Vector3(0.24, 0.10, 0.30), dark)
	# Spine stripe.
	box(ship, Vector3(0, 0.15, 0.48), Vector3(0.12, 0.06, 0.42), blue)
	# Wings: stepped sweep, gold tips, cyan underside lights.
	for side in [-1.0, 1.0]:
		box(ship, Vector3(side * 0.34, -0.02, 0.18), Vector3(0.42, 0.10, 0.52), blue)
		box(ship, Vector3(side * 0.62, -0.02, 0.34), Vector3(0.34, 0.09, 0.42), blue)
		box(ship, Vector3(side * 0.88, -0.01, 0.50), Vector3(0.26, 0.08, 0.30), hull)
		box(ship, Vector3(side * 1.02, 0.0, 0.58), Vector3(0.10, 0.09, 0.22), gold)
		box(ship, Vector3(side * 0.62, -0.09, 0.34), Vector3(0.20, 0.04, 0.20), cyan, 1.4)
		# Tail fins.
		box(ship, Vector3(side * 0.20, 0.16, 0.62), Vector3(0.07, 0.30, 0.30), blue)
		box(ship, Vector3(side * 0.20, 0.30, 0.66), Vector3(0.07, 0.08, 0.20), gold)
		# Engine blocks + glow.
		box(ship, Vector3(side * 0.17, -0.02, 0.66), Vector3(0.20, 0.22, 0.30), dark)
		box(ship, Vector3(side * 0.17, -0.02, 0.85), Vector3(0.14, 0.14, 0.08), cyan, 2.2)
	cast_default = false
	blob_shadow(ship, 0.58, shadow_y, shadow_alpha)
	return ship


# ------------------------------------------------------------------- enemies
static func build_enemy(kind: String) -> Node3D:
	
	var root := Node3D.new()
	match kind:
		"drone":
			var body := Color(0.55, 0.58, 0.66)
			var accent := Color(0.95, 0.30, 0.48)
			box(root, Vector3(0, 0, 0), Vector3(0.42, 0.24, 0.55), body)
			box(root, Vector3(0, 0.16, -0.05), Vector3(0.24, 0.14, 0.30), accent, 0.5)
			for side in [-1.0, 1.0]:
				box(root, Vector3(side * 0.38, -0.02, 0.10), Vector3(0.36, 0.09, 0.34), body)
				box(root, Vector3(side * 0.58, 0.0, 0.16), Vector3(0.10, 0.10, 0.18), accent, 0.9)
			box(root, Vector3(0, -0.05, 0.38), Vector3(0.16, 0.16, 0.22), accent, 1.2) # eye toward player
		"shooter":
			var body := Color(0.42, 0.30, 0.62)
			var accent := Color(1.0, 0.55, 0.16)
			box(root, Vector3(0, 0, 0), Vector3(0.52, 0.34, 0.70), body)
			box(root, Vector3(0, 0.24, -0.12), Vector3(0.34, 0.18, 0.40), Color(0.30, 0.20, 0.46))
			box(root, Vector3(0, 0.05, 0.52), Vector3(0.16, 0.16, 0.42), Color(0.16, 0.14, 0.20)) # cannon
			box(root, Vector3(0, 0.05, 0.76), Vector3(0.20, 0.20, 0.10), accent, 1.6) # muzzle
			for side in [-1.0, 1.0]:
				box(root, Vector3(side * 0.48, -0.04, -0.05), Vector3(0.42, 0.11, 0.46), body)
				box(root, Vector3(side * 0.72, 0.06, -0.16), Vector3(0.12, 0.30, 0.30), accent, 0.4)
		"kamikaze":
			var body := Color(0.96, 0.52, 0.14)
			var dark := Color(0.22, 0.14, 0.10)
			box(root, Vector3(0, 0, 0.10), Vector3(0.26, 0.22, 0.55), body)
			box(root, Vector3(0, 0, 0.48), Vector3(0.14, 0.14, 0.26), Color(1.0, 0.25, 0.20), 1.4)
			for side in [-1.0, 1.0]:
				box(root, Vector3(side * 0.30, 0.02, -0.22), Vector3(0.38, 0.07, 0.26), dark)
			box(root, Vector3(0, 0.18, -0.05), Vector3(0.10, 0.18, 0.34), dark)
		"heavy":
			var body := Color(0.34, 0.40, 0.46)
			var accent := Color(0.92, 0.24, 0.24)
			box(root, Vector3(0, 0, 0), Vector3(1.05, 0.55, 1.25), body)
			box(root, Vector3(0, 0.40, -0.15), Vector3(0.70, 0.30, 0.80), Color(0.26, 0.31, 0.37))
			box(root, Vector3(0, 0.18, 0.42), Vector3(0.40, 0.22, 0.30), accent, 0.9) # core
			for side in [-1.0, 1.0]:
				box(root, Vector3(side * 0.78, -0.05, 0.05), Vector3(0.55, 0.34, 0.95), body)
				box(root, Vector3(side * 0.78, 0.05, 0.58), Vector3(0.18, 0.18, 0.30), Color(0.14, 0.15, 0.18))
				box(root, Vector3(side * 0.78, 0.05, 0.76), Vector3(0.22, 0.22, 0.08), accent, 1.4)
		"carrier":
			var body := Color(0.16, 0.62, 0.42)
			var gold := Color(1.0, 0.80, 0.25)
			box(root, Vector3(0, 0, 0), Vector3(0.55, 0.36, 0.80), body)
			box(root, Vector3(0, 0.30, 0), Vector3(0.38, 0.26, 0.50), gold, 0.55) # cargo pod
			box(root, Vector3(0, 0.46, 0), Vector3(0.20, 0.10, 0.28), Color(1, 1, 1), 0.8)
			for side in [-1.0, 1.0]:
				box(root, Vector3(side * 0.48, -0.03, 0.08), Vector3(0.40, 0.10, 0.44), body)
				box(root, Vector3(side * 0.70, 0.0, 0.14), Vector3(0.10, 0.10, 0.20), gold, 1.2)
	cast_default = false
	blob_shadow(root, 0.50 if kind != "heavy" else 0.82)
	return root


# ---------------------------------------------------------------------- boss
static func build_boss() -> Node3D:
	## "Iron Wolf" — original voxel mech-wolf: armored head, ears, snout,
	## shoulder cannons and a glowing core. Faces +Z (toward the player).
	
	var root := Node3D.new()
	var armor := Color(0.27, 0.33, 0.44)
	var dark := Color(0.18, 0.22, 0.30)
	var steel := Color(0.62, 0.68, 0.76)
	var red := Color(1.0, 0.22, 0.22)
	var amber := Color(1.0, 0.62, 0.16)

	# Torso / shoulders.
	box(root, Vector3(0, 0.1, -0.55), Vector3(2.5, 0.95, 1.5), armor)
	box(root, Vector3(0, 0.72, -0.70), Vector3(1.7, 0.45, 1.1), dark)
	for side in [-1.0, 1.0]:
		box(root, Vector3(side * 1.55, 0.25, -0.45), Vector3(0.85, 0.85, 1.25), armor)
		box(root, Vector3(side * 1.55, 0.78, -0.45), Vector3(0.60, 0.28, 0.85), steel)
		# Shoulder cannons.
		box(root, Vector3(side * 1.55, 0.30, 0.42), Vector3(0.34, 0.34, 0.85), dark)
		box(root, Vector3(side * 1.55, 0.30, 0.90), Vector3(0.42, 0.42, 0.14), red, 1.5)
		# Front paws with claws.
		box(root, Vector3(side * 0.95, -0.42, 0.55), Vector3(0.55, 0.42, 0.95), dark)
		for claw in [-0.16, 0.0, 0.16]:
			box(root, Vector3(side * 0.95 + claw, -0.48, 1.14), Vector3(0.09, 0.16, 0.26), steel)
	# Head.
	box(root, Vector3(0, 0.45, 0.42), Vector3(1.15, 0.85, 0.95), armor)
	box(root, Vector3(0, 0.78, 0.30), Vector3(0.90, 0.28, 0.70), steel)
	# Snout + jaw + fangs.
	box(root, Vector3(0, 0.28, 1.12), Vector3(0.62, 0.42, 0.72), steel)
	box(root, Vector3(0, 0.42, 1.36), Vector3(0.30, 0.20, 0.14), dark) # nose
	box(root, Vector3(0, -0.02, 1.02), Vector3(0.54, 0.18, 0.50), dark) # jaw
	for side in [-1.0, 1.0]:
		box(root, Vector3(side * 0.20, 0.02, 1.28), Vector3(0.09, 0.26, 0.09), Color(0.95, 0.96, 0.98))
		# Ears.
		box(root, Vector3(side * 0.42, 1.22, 0.28), Vector3(0.28, 0.78, 0.18), armor)
		box(root, Vector3(side * 0.42, 1.68, 0.28), Vector3(0.15, 0.28, 0.13), dark)
		box(root, Vector3(side * 0.42, 1.10, 0.38), Vector3(0.14, 0.34, 0.05), red, 0.7)
		# Eyes.
		box(root, Vector3(side * 0.30, 0.58, 0.92), Vector3(0.22, 0.14, 0.06), red, 2.6)
	# Core in the chest.
	box(root, Vector3(0, 0.05, 0.28), Vector3(0.52, 0.52, 0.18), amber, 1.8)
	box(root, Vector3(0, 0.05, 0.40), Vector3(0.28, 0.28, 0.10), Color(1, 0.9, 0.6), 2.4)
	# Back spikes.
	for i in 4:
		box(root, Vector3(0, 0.95, -0.45 - float(i) * 0.34),
			Vector3(0.16, 0.42 - float(i) * 0.06, 0.16), steel)
	cast_default = false
	blob_shadow(root, 1.55, -1.42, 0.34)
	return root


# ------------------------------------------------------------------- scenery
static func build_tree(rng: RandomNumberGenerator) -> Node3D:
	cast_default = true
	var tree := Node3D.new()
	var trunk := Color(0.32, 0.22, 0.14)
	var greens := [Color(0.11, 0.33, 0.16), Color(0.15, 0.41, 0.19), Color(0.09, 0.28, 0.14)]
	var g: Color = greens[rng.randi_range(0, greens.size() - 1)]
	var h := rng.randf_range(0.75, 1.25)
	box(tree, Vector3(0, 0.28 * h, 0), Vector3(0.16, 0.56 * h, 0.16), trunk)
	# Gradient-darkened canopy base: cheap AO inside the foliage mass.
	box(tree, Vector3(0, 0.50 * h, 0), Vector3(0.70, 0.22, 0.70), g.darkened(0.38))
	box(tree, Vector3(0, 0.72 * h, 0), Vector3(0.78, 0.55, 0.78), g)
	box(tree, Vector3(0.10, 1.05 * h, -0.06), Vector3(0.56, 0.45, 0.56), g.lightened(0.08))
	box(tree, Vector3(-0.06, 1.32 * h, 0.05), Vector3(0.34, 0.34, 0.34), g.lightened(0.16))
	cast_default = false
	contact_shadow(tree, 0.62)
	return tree


static func build_rock(rng: RandomNumberGenerator) -> Node3D:
	cast_default = true
	var rock := Node3D.new()
	var gray := Color(0.42, 0.45, 0.48)
	var s := rng.randf_range(0.35, 0.8)
	box(rock, Vector3(0, s * 0.32, 0), Vector3(s, s * 0.65, s * 0.85), gray)
	box(rock, Vector3(s * 0.28, s * 0.62, -s * 0.1), Vector3(s * 0.55, s * 0.45, s * 0.5), gray.lightened(0.1))
	cast_default = false
	contact_shadow(rock, s * 0.85)
	return rock


static func build_watchtower() -> Node3D:
	## Landmark: wooden watchtower that scrolls past on the forest edge.
	cast_default = true
	var tower := Node3D.new()
	var wood := Color(0.45, 0.32, 0.20)
	var dark_wood := Color(0.34, 0.24, 0.15)
	for sx in [-0.32, 0.32]:
		for sz in [-0.32, 0.32]:
			box(tower, Vector3(sx, 0.8, sz), Vector3(0.13, 1.6, 0.13), dark_wood)
	box(tower, Vector3(0, 1.68, 0), Vector3(1.05, 0.14, 1.05), wood)
	box(tower, Vector3(0, 2.02, 0), Vector3(0.82, 0.55, 0.82), wood)
	box(tower, Vector3(0, 2.05, 0.43), Vector3(0.5, 0.32, 0.05), Color(0.12, 0.18, 0.24))
	box(tower, Vector3(0, 2.42, 0), Vector3(1.15, 0.16, 1.15), Color(0.55, 0.28, 0.18))
	box(tower, Vector3(0, 2.62, 0), Vector3(0.72, 0.26, 0.72), Color(0.62, 0.32, 0.20))
	box(tower, Vector3(0, 2.86, 0), Vector3(0.12, 0.30, 0.12), dark_wood)
	box(tower, Vector3(0.22, 2.92, 0), Vector3(0.34, 0.16, 0.04), Color(0.95, 0.75, 0.25), 0.4)
	cast_default = false
	contact_shadow(tower, 0.95)
	return tower
