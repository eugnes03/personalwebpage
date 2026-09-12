// Site additions: Live Mathematics + Right Now (home)
// Plain JS, no dependencies. Safe to include on every page — each block checks for its elements.

function mulberry32(seed) {
    return function () {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/* ---------- Live Mathematics (home) ---------- */
(function () {
    const canvas = document.getElementById('viz-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let seed = 1;

    window.regenerateViz = function () {
        seed += 1;
        draw();
    };

    function draw() {
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#efe8d8';
        ctx.fillRect(0, 0, w, h);
        drawWalk(w, h);
    }

    function drawWalk(w, h) {
        const rand = mulberry32(seed * 1000 + 7);
        let x = w / 2, y = h / 2;
        ctx.strokeStyle = '#7a2e22';
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let i = 0; i < 600; i++) {
            const angle = rand() * Math.PI * 2;
            const len = 3 + rand() * 3;
            x = Math.max(10, Math.min(w - 10, x + Math.cos(angle) * len));
            y = Math.max(10, Math.min(h - 10, y + Math.sin(angle) * len));
            ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#8a7c68';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7a2e22';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    draw();
})();

/* ---------- Right Now (home) ---------- */
(function () {
    const updatedEl = document.getElementById('now-updated');
    if (!updatedEl) return;

    function relativeDate(dateStr) {
        const days = Math.round((Date.now() - new Date(dateStr + 'T00:00:00')) / 86400000);
        if (days <= 0) return 'Updated today';
        if (days === 1) return 'Updated 1 day ago';
        return `Updated ${days} days ago`;
    }

    fetch('js/now.json')
        .then((res) => res.json())
        .then((data) => {
            updatedEl.textContent = relativeDate(data.updated);

            const readingList = Array.isArray(data.reading) ? data.reading : [data.reading];
            document.getElementById('now-reading-rows').innerHTML = readingList
                .map(
                    (book) => `
                    <div class="now-row">
                        <p class="now-row-label">Reading</p>
                        <p class="now-row-title">${book.title}</p>
                        ${book.meta ? `<p class="now-row-meta">${book.meta}</p>` : ''}
                    </div>`
                )
                .join('');

            document.getElementById('now-building-title').innerHTML = data.building.title;
            document.getElementById('now-building-meta').textContent = data.building.meta;
        })
        .catch(() => {
            updatedEl.textContent = '';
        });
})();

