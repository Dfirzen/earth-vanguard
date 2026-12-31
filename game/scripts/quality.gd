class_name EVQuality
extends RefCounted

## Graphics quality tiers + altitude-pass rules, kept pure (no nodes) so
## they are unit-tested headlessly like logic.gd.
##
## Renderer note: the project uses Godot's Compatibility renderer because
## it is the only renderer that exports to Web, and it runs on low-end
## Android. Compatibility has no SSAO (that is Forward+ only), so "AO" on
## the Alto tier is a believable fake: soft contact-shadow discs under
## trees/rocks/tower, gradient-darkened canopy bases, blob shadows under
## flying units and real directional shadows. Switching to Forward+ would
## gain true SSAO but lose the Web export and weak-phone support, so the
## universal path wins; see README.

const MODE_AUTO := "auto"
const MODE_HIGH := "alto"
const MODE_LOW := "baixo"
const MODES := [MODE_AUTO, MODE_HIGH, MODE_LOW]

const TIER_HIGH := "alto"
const TIER_LOW := "baixo"


static func normalize_mode(mode: String) -> String:
	return mode if MODES.has(mode) else MODE_AUTO


## Automático: desktop (Windows/Linux/macOS) = Alto; mobile and web on a
## phone = Baixo. `features` is OS.get_feature_tags()-style data, passed in
## so this stays testable: e.g. ["windows"], ["android"], ["web_android"].
static func resolve_tier(mode: String, features: Array) -> String:
	match normalize_mode(mode):
		MODE_HIGH:
			return TIER_HIGH
		MODE_LOW:
			return TIER_LOW
	for tag in ["android", "ios", "web_android", "web_ios", "mobile"]:
		if features.has(tag):
			return TIER_LOW
	return TIER_HIGH


## Per-tier rendering budget. main.gd applies these; nothing here touches
## the scene tree.
static func tier_settings(tier: String) -> Dictionary:
	if tier == TIER_HIGH:
		return {
			"msaa_3d": 2, # Viewport.MSAA_4X — kills the jagged voxel edges
			"directional_shadows": true,
			"shadow_atlas_size": 4096,
			"fake_ao": true, # contact discs + canopy gradient (see header)
			"shaders": true, # cloud soft-edge, river shimmer, vignette
			"glow": true,
			"color_grade": true,
			"cloud_count": 18,
			"cloud_scale": 1.0,
			"wind_streaks": true, # Alto-only speed lines at the edges
			"particle_factor": 1.0,
			"contrail_rate": 0.85,
		}
	return {
		"msaa_3d": 0, # off on phones; MSAA is the priciest knob here
		"directional_shadows": false, # blob/contact shadows still ground units
		"shadow_atlas_size": 1024,
		"fake_ao": false, # saves ~200 disc draw calls in the forest
		"shaders": false, # plain alpha materials instead
		"glow": false,
		"color_grade": false,
		"cloud_count": 10,
		"cloud_scale": 0.72, # smaller clouds on phones
		"wind_streaks": false,
		"particle_factor": 0.45,
		"contrail_rate": 0.35,
	}


## Altitude-pass cloud opacity rule (Jarvis): "if a bullet can hide behind
## a cloud, the cloud is wrong." Clouds fade automatically when the boss
## is up or the bullet count climbs toward bullet-hell density.
static func cloud_opacity_factor(boss_active: bool, enemy_bullet_count: int) -> float:
	var factor := 1.0
	if boss_active:
		factor = minf(factor, 0.45)
	if enemy_bullet_count > 24:
		# 25 bullets -> ~0.92, 60+ bullets -> 0.35 floor.
		factor = minf(factor, clampf(1.15 - float(enemy_bullet_count) * 0.013, 0.35, 1.0))
	return factor


## Profile (user://profile.cfg) round-trip for the graphics options, pure
## so persistence is covered by tests without touching the filesystem.
static func options_to_profile(mode: String, altitude: bool) -> Dictionary:
	return {"quality_mode": normalize_mode(mode), "altitude": altitude}


static func options_from_profile(saved: Dictionary) -> Dictionary:
	return {
		"quality_mode": normalize_mode(String(saved.get("quality_mode", MODE_AUTO))),
		"altitude": bool(saved.get("altitude", true)),
	}


## Altitude iteration 2 (Diego: "joga a nave laaaaa pra cima"): the whole
## flight plane rises far above a shrunken, hazier ground, with a real
## cloud layer below the ship. Pure numbers so the proportions are
## unit-tested; main.gd applies them. Gameplay (hitbox, speeds, bounds)
## never reads these — only visuals do. OFF = the old close-to-ground look,
## kept for the A/B checkbox.
static func altitude_profile(enabled: bool) -> Dictionary:
	if enabled:
		return {
			"plane_y": 2.65, # flight plane height above the ground
			"terrain_speed": 4.2, # far below = scrolls much slower (v2 pace +17%)
			"cloud_speed": 12.4, # cloud layer races past under the ship
			"scenery_scale": 0.46, # trees/rocks/tower read far away
			"haze": 0.22, # ground pulled toward pale blue-green air
			"cloud_edge_alpha": 0.55,
			"cloud_veil_alpha": 0.17,
			"shadow_dx": 0.95, # long ship<->shadow separation = altitude
			"shadow_dz": 1.15,
			"shadow_scale": 0.60,
			"shadow_alpha_factor": 0.78,
		}
	return {
		"plane_y": 1.22,
		"terrain_speed": 7.2, # v2 pace +16%
		"cloud_speed": 8.8,
		"scenery_scale": 1.0,
		"haze": 0.0,
		"cloud_edge_alpha": 0.38,
		"cloud_veil_alpha": 0.10,
		"shadow_dx": 0.18,
		"shadow_dz": 0.22,
		"shadow_scale": 1.24,
		"shadow_alpha_factor": 1.2,
	}
