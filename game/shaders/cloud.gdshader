shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded, fog_disabled;

// Soft voxel cloud: alpha fades at each puff's UV edges and at grazing
// angles, so blocky puffs read as vapor instead of glass slabs.
// depth_draw_never + normal depth TEST means opaque enemy bullets (which
// fly above the cloud plane) always win and can never hide behind a cloud.
uniform vec4 albedo : source_color = vec4(0.97, 0.99, 1.0, 0.34);
uniform float alpha_scale : hint_range(0.0, 1.0) = 1.0;

void fragment() {
	vec2 edge = smoothstep(0.0, 0.5, UV) * smoothstep(1.0, 0.5, UV);
	float facing = abs(dot(normalize(NORMAL), normalize(VIEW)));
	float soft = smoothstep(0.0, 0.85, facing);
	ALBEDO = albedo.rgb;
	ALPHA = albedo.a * alpha_scale * edge.x * edge.y * (0.30 + 0.70 * soft);
}
