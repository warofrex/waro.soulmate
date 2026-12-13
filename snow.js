const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");

const snowflakes = [];
const snowCount = 25;

function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

resize();
new ResizeObserver(resize).observe(canvas);

for (let i = 0; i < snowCount; i++) {
    snowflakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 1.5 + 0.3,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.6 + 0.4
    });
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const flake of snowflakes) {
        ctx.beginPath();

        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;

        ctx.arc(
            flake.x,
            flake.y,
            flake.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        flake.y += flake.speed;

        flake.phase += 0.015;
        flake.x += Math.sin(flake.phase) * 0.5;

        if (flake.y > canvas.height + flake.radius) {
            flake.y = -flake.radius;
            flake.x = Math.random() * canvas.width;
        }

        if (flake.x < 0)
            flake.x = canvas.width;

        if (flake.x > canvas.width)
            flake.x = 0;
    }

    requestAnimationFrame(animate);
}

animate();