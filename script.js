const canvas = document.getElementById('drawCanvas');
const ctx = canvas.getContext('2d');
const resultDiv = document.getElementById('result');
const clearButton = document.getElementById('clearButton');

let isDrawing = false;
let points = [];

function resizeCanvas() {
    const size = Math.min(window.innerWidth, window.innerHeight) * 0.8;
    canvas.width = size;
    canvas.height = size;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function startDrawing(e) {
    isDrawing = true;
    points = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    const pos = getMousePos(e);
    ctx.moveTo(pos.x, pos.y);
    points.push(pos);
}

function draw(e) {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    points.push(pos);
}

function stopDrawing() {
    if (!isDrawing) return;
    isDrawing = false;
    ctx.closePath();
    analyzeDrawing();
}

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
        return {
            x: e.touches[0].clientX - rect.left,
            y: e.touches[0].clientY - rect.top
        };
    }
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function analyzeDrawing() {
    if (points.length < 10) {
        resultDiv.textContent = "Draw a bigger circle!";
        return;
    }

    // Placeholder for circle analysis logic
    const score = calculatePerfection(points);
    resultDiv.textContent = `Perfection: ${score.toFixed(2)}%`;
}

function calculatePerfection(points) {
    const n = points.length;

    // 1. Find the geometric center of the points
    let sumX = 0, sumY = 0;
    for (const p of points) {
        sumX += p.x;
        sumY += p.y;
    }
    const centerX = sumX / n;
    const centerY = sumY / n;

    // 2. Calculate the average radius
    let totalRadius = 0;
    const radii = [];
    for (const p of points) {
        const r = Math.sqrt(Math.pow(p.x - centerX, 2) + Math.pow(p.y - centerY, 2));
        totalRadius += r;
        radii.push(r);
    }
    const avgRadius = totalRadius / n;

    // 3. Calculate the standard deviation of the radii
    let radiusVariance = 0;
    for (const r of radii) {
        radiusVariance += Math.pow(r - avgRadius, 2);
    }
    const stdDev = Math.sqrt(radiusVariance / n);

    // 4. Calculate a "perfection" score.
    // A lower standard deviation means a more perfect circle.
    // We'll scale the score to be between 0 and 100.
    // This scaling factor is arbitrary and can be tuned for better results.
    const perfection = Math.max(0, 100 - (stdDev / avgRadius) * 100);

    return perfection;
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    resultDiv.textContent = '';
    points = [];
}

// Event Listeners
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseleave', stopDrawing);

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrawing(e);
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e);
}, { passive: false });
canvas.addEventListener('touchend', stopDrawing);

clearButton.addEventListener('click', clearCanvas);
