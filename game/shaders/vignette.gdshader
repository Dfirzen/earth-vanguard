shader_type canvas_item;

// Subtle vignette + warm center grade (Alto tier). Drawn on a full-rect
// ColorRect above the 3D view but below the HUD text layers that matter;
// alpha stays low so bullet readability is untouched.
uniform float strength : hint_range(0.0, 1.0) = 0.32;

void fragment() {
	vec2 d = UV - vec2(0.5);
	float dist = length(d) * 1.42;
	float vig = smoothstep(0.55, 1.05, dist);
	COLOR = vec4(vec3(0.02, 0.05, 0.09), vig * strength);
}
