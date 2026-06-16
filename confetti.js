(function() {
    let canvas = null;
    let ctx = null;
    let particles = [];
    let animationId = null;
    let stopTimeout = null;

    const colors = ['#e91e8c', '#f48fb1', '#ce93d8', '#b39ddb', '#fff'];

    class ConfettiParticle {
        constructor(width, height) {
            this.width = width;
            this.height = height;
            // Particles start just above the top of the viewport
            this.x = Math.random() * width;
            this.y = Math.random() * -100 - 10; 
            this.size = Math.random() * 8 + 4;
            this.vx = Math.random() * 4 - 2;
            this.vy = Math.random() * 4 + 2;
            this.gravity = 0.25 + Math.random() * 0.1; // Falls with gravity (approx 0.3 per frame)
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.opacity = 1;
            this.fadeSpeed = 0.004 + Math.random() * 0.004; // Fades out over ~3 seconds
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 4 - 2;
            this.wobble = Math.random() * Math.PI;
            this.wobbleSpeed = 0.02 + Math.random() * 0.03;
        }

        update() {
            this.vy += this.gravity;
            this.y += this.vy;
            
            // Side-to-side drift
            this.wobble += this.wobbleSpeed;
            this.x += this.vx + Math.sin(this.wobble) * 0.5;
            
            this.rotation += this.rotationSpeed;
            this.opacity -= this.fadeSpeed;
            return this.opacity > 0 && this.y < this.height;
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size / 2);
            ctx.restore();
        }
    }

    function resizeCanvas() {
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        let alive = false;
        for (let i = 0; i < particles.length; i++) {
            let p = particles[i];
            if (p.update()) {
                p.draw(ctx);
                alive = true;
            }
        }
        
        if (alive) {
            animationId = requestAnimationFrame(animate);
        } else {
            cleanup();
        }
    }

    function cleanup() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        if (canvas && canvas.parentNode) {
            canvas.parentNode.removeChild(canvas);
            canvas = null;
            ctx = null;
        }
        particles = [];
    }

    window.startConfetti = function() {
        cleanup();
        if (stopTimeout) {
            clearTimeout(stopTimeout);
        }

        // Create canvas element dynamically
        canvas = document.createElement('canvas');
        canvas.id = 'confetti-canvas';
        canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;';
        document.body.appendChild(canvas);
        
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Populate particles
        for (let i = 0; i < 150; i++) {
            particles.push(new ConfettiParticle(canvas.width, canvas.height));
        }

        // Start animation loop
        animate();

        // Auto stop after 4 seconds
        stopTimeout = setTimeout(function() {
            cleanup();
            window.removeEventListener('resize', resizeCanvas);
        }, 4000);
    };
})();
