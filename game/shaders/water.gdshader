shader_type spatial;
render_mode specular_schlick_ggx;

// River shimmer: gentle moving bands over the voxel-blue base give the
// water flow direction without turning it into a swimming pool.
// Alto tier only; Baixo uses the plain colored material.
uniform vec4 deep : source_color = vec4(0.05, 0.34, 0.50, 1.0);
uniform vec4 shallow : source_color = vec4(0.08, 0.43, 0.59, 1.0);

void fragment() {
	float flow = sin((UV.y * 14.0) - TIME * 2.2 + sin(UV.x * 7.0) * 1.2);
	float sparkle = smoothstep(0.96, 0.995, sin(UV.x * 61.0 + UV.y * 83.0 - TIME * 3.0));
	vec3 col = mix(deep.rgb, shallow.rgb, 0.5 + 0.28 * flow);
	col += vec3(0.40, 0.55, 0.60) * sparkle * 0.10;
	ALBEDO = col;
	ROUGHNESS = 0.22;
	SPECULAR = 0.30;
	EMISSION = col * 0.03;
}
