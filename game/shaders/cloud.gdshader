shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded, fog_disabled;

// Voxel cloud deck (altitude iteration 2): puffs keep crisp blocky faces
// so clusters read as chunky voxel clouds below the ship, not glass
// sheets. Only grazing-angle faces fade, which softens the silhouette.
// depth_draw_never + normal depth TEST means opaque enemy bullets (which
// fly above the cloud plane) always win and can never hide behind a cloud.
uniform vec4 albedo : source_color = vec4(0.97, 0.99, 1.0, 0.55);
uniform float alpha_scale : hint_range(0.0, 1.0) = 1.0;

void fragment() {
	float facing = abs(dot(normalize(NORMAL), normalize(VIEW)));
	float soft = smoothstep(0.0, 0.65, facing);
	// Slight vertical shading: bright tops, cooler bellies.
	float belly = clamp(NORMAL.y * 0.5 + 0.5, 0.0, 1.0);
	ALBEDO = albedo.rgb * mix(0.86, 1.04, belly);
	ALPHA = albedo.a * alpha_scale * (0.45 + 0.55 * soft);
}
