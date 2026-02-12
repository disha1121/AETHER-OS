document.addEventListener('DOMContentLoaded', () => {
    // --- Bootloader ---
    const bootloader = document.getElementById('bootloader');
    const desktop = document.getElementById('desktop');
    const bootText = document.getElementById('boot-text');
    
    const bootMessages = [
        "Initializing Kernel...",
        "Loading Core Modules...",
        "Bypassing Firewalls...",
        "Establishing Secure Link...",
        "Access Granted."
    ];

    let msgIndex = 0;
    const msgInterval = setInterval(() => {
        if (msgIndex < bootMessages.length) {
            bootText.innerText = bootMessages[msgIndex];
            msgIndex++;
        }
    }, 600);

    setTimeout(() => {
        clearInterval(msgInterval);
        bootloader.style.display = 'none';
        desktop.classList.remove('hidden');
        // Trigger reflow
        void desktop.offsetWidth;
        desktop.classList.add('visible');
        initOS();
    }, 3500);

    function initOS() {
        initDraggableWindows();
        initTerminal();
        initSystemStats();
        initGame();
    }

    // --- Window Dragging ---
    function initDraggableWindows() {
        const windows = document.querySelectorAll('.window');
        let activeWindow = null;
        let initialX, initialY;
        let currentX, currentY;
        let xOffset = 0, yOffset = 0;

        windows.forEach(win => {
            const header = win.querySelector('.window-header');
            
            // Bring to front on click
            win.addEventListener('mousedown', () => {
                windows.forEach(w => w.style.zIndex = 1);
                win.style.zIndex = 10;
            });

            header.addEventListener('mousedown', dragStart);

            function dragStart(e) {
                initialX = e.clientX - xOffset;
                initialY = e.clientY - yOffset;

                // Get current transform if any (not using transform here, using top/left)
                // Actually, let's just use offset logic relative to the element's top/left
                const rect = win.getBoundingClientRect();
                initialX = e.clientX - rect.left;
                initialY = e.clientY - rect.top;

                activeWindow = win;
                document.addEventListener('mousemove', drag);
                document.addEventListener('mouseup', dragEnd);
            }

            function drag(e) {
                if (activeWindow) {
                    e.preventDefault();
                    currentX = e.clientX - initialX;
                    currentY = e.clientY - initialY;
                    activeWindow.style.left = `${currentX}px`;
                    activeWindow.style.top = `${currentY}px`;
                }
            }

            function dragEnd() {
                initialX = currentX;
                initialY = currentY;
                activeWindow = null;
                document.removeEventListener('mousemove', drag);
                document.removeEventListener('mouseup', dragEnd);
            }
        });
    }

    // --- Terminal ---
    function initTerminal() {
        const input = document.getElementById('term-input');
        const output = document.getElementById('terminal-output');

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = input.value.trim().toLowerCase();
                input.value = '';
                printLine(`> ${cmd}`);
                processCommand(cmd);
                output.scrollTop = output.scrollHeight;
            }
        });

        function printLine(text, type = '') {
            const div = document.createElement('div');
            div.className = `line ${type}`;
            div.textContent = text;
            output.appendChild(div);
        }

        function processCommand(cmd) {
            switch(cmd) {
                case 'help':
                    printLine('Available commands: help, status, clear, date, whoami, reboot');
                    break;
                case 'status':
                    printLine('System Integrity: 98%', 'success');
                    printLine('Threat Level: MODERATE', 'info');
                    printLine('Connection: ENCRYPTED', 'success');
                    break;
                case 'clear':
                    output.innerHTML = '';
                    break;
                case 'date':
                    printLine(new Date().toString());
                    break;
                case 'whoami':
                    printLine('User: ROOT_ADMIN', 'success');
                    break;
                case 'reboot':
                    location.reload();
                    break;
                default:
                    printLine(`Command not found: ${cmd}`, 'error');
            }
        }
    }

    // --- System Stats ---
    function initSystemStats() {
        // CPU Graph
        const cpuCanvas = document.getElementById('cpu-graph');
        const cpuCtx = cpuCanvas.getContext('2d');
        const cpuData = new Array(50).fill(0);
        
        // RAM Graph
        const ramCanvas = document.getElementById('ram-graph');
        const ramCtx = ramCanvas.getContext('2d');
        const ramData = new Array(50).fill(0);

        // Network Grid
        const netGrid = document.getElementById('net-grid');
        for(let i=0; i<40; i++) {
            const cell = document.createElement('div');
            cell.className = 'net-cell';
            netGrid.appendChild(cell);
        }
        const netCells = document.querySelectorAll('.net-cell');

        function drawGraph(ctx, data, color) {
            const w = ctx.canvas.width;
            const h = ctx.canvas.height;
            ctx.clearRect(0, 0, w, h);
            
            ctx.beginPath();
            ctx.moveTo(0, h);
            
            const step = w / (data.length - 1);
            
            for(let i=0; i<data.length; i++) {
                const x = i * step;
                const y = h - (data[i] * h);
                ctx.lineTo(x, y);
            }
            
            ctx.lineTo(w, h);
            ctx.closePath();
            
            ctx.fillStyle = color;
            ctx.fill();
            
            ctx.strokeStyle = '#fff';
            ctx.stroke();
        }

        setInterval(() => {
            // Update CPU
            cpuData.shift();
            cpuData.push(Math.random());
            drawGraph(cpuCtx, cpuData, 'rgba(0, 243, 255, 0.2)');
            document.getElementById('cpu-val').innerText = Math.floor(cpuData[cpuData.length-1]*100) + '%';

            // Update RAM
            ramData.shift();
            ramData.push(Math.random() * 0.5 + 0.2); // More stable
            drawGraph(ramCtx, ramData, 'rgba(255, 191, 0, 0.2)');
            document.getElementById('ram-val').innerText = Math.floor(ramData[ramData.length-1]*100) + '%';

            // Update Network
            const randIdx = Math.floor(Math.random() * netCells.length);
            netCells[randIdx].classList.add('active');
            setTimeout(() => netCells[randIdx].classList.remove('active'), 200);

        }, 200);
    }

    // --- Game: Circuit Breach ---
    function initGame() {
        const canvas = document.getElementById('game-canvas');
        const ctx = canvas.getContext('2d');
        const statusEl = document.getElementById('game-status');
        const startBtn = document.getElementById('game-start-btn');

        let nodes = [];
        let connections = [];
        let playerPath = []; // Array of node indices
        let corruptionPath = [];
        let isPlaying = false;
        let gameWon = false;
        let gameLost = false;
        let ripples = [];

        // Game Config
        const cols = 5;
        const rows = 4;
        const padding = 40;
        
        function generateGrid() {
            nodes = [];
            const xStep = (canvas.width - padding*2) / (cols - 1);
            const yStep = (canvas.height - padding*2) / (rows - 1);

            for(let r=0; r<rows; r++) {
                for(let c=0; c<cols; c++) {
                    nodes.push({
                        x: padding + c * xStep,
                        y: padding + r * yStep,
                        r: 0,
                        c: c,
                        index: nodes.length,
                        state: 'neutral' // neutral, player, corrupted, start, end
                    });
                }
            }
            // Set Start (Top Left) and End (Bottom Right)
            nodes[0].state = 'start';
            nodes[nodes.length-1].state = 'end';
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw Connections
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 1;
            // Draw horizontal
            for(let i=0; i<nodes.length; i++) {
                if ((i+1) % cols !== 0) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[i+1].x, nodes[i+1].y);
                    ctx.stroke();
                }
            }
            // Draw vertical
            for(let i=0; i<nodes.length - cols; i++) {
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[i+cols].x, nodes[i+cols].y);
                ctx.stroke();
            }

            // Draw Player Path Lines
            if (playerPath.length > 1) {
                ctx.strokeStyle = '#00f3ff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(nodes[playerPath[0]].x, nodes[playerPath[0]].y);
                for(let i=1; i<playerPath.length; i++) {
                    ctx.lineTo(nodes[playerPath[i]].x, nodes[playerPath[i]].y);
                }
                ctx.stroke();
            }

            // Draw Corruption Path Lines
            if (corruptionPath.length > 1) {
                ctx.strokeStyle = '#ff2a2a';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(nodes[corruptionPath[0]].x, nodes[corruptionPath[0]].y);
                for(let i=1; i<corruptionPath.length; i++) {
                    ctx.lineTo(nodes[corruptionPath[i]].x, nodes[corruptionPath[i]].y);
                }
                ctx.stroke();
            }

            // Draw Nodes
            nodes.forEach(node => {
                ctx.beginPath();
                ctx.arc(node.x, node.y, 6, 0, Math.PI*2);
                
                if (node.state === 'start' || node.state === 'end') {
                    ctx.fillStyle = '#fff';
                } else if (node.state === 'player') {
                    ctx.fillStyle = '#00f3ff';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#00f3ff';
                } else if (node.state === 'corrupted') {
                    ctx.fillStyle = '#ff2a2a';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#ff2a2a';
                } else {
                    ctx.fillStyle = '#333';
                    ctx.shadowBlur = 0;
                }
                ctx.fill();
                ctx.shadowBlur = 0; // Reset
            });

            // Draw Ripples
            ripples.forEach((r, idx) => {
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.radius, 0, Math.PI*2);
                ctx.strokeStyle = `rgba(0, 243, 255, ${r.alpha})`;
                ctx.lineWidth = 2;
                ctx.stroke();
                r.radius += 2;
                r.alpha -= 0.05;
                if (r.alpha <= 0) ripples.splice(idx, 1);
            });

            if (isPlaying) requestAnimationFrame(draw);
        }

        function getClickedNode(x, y) {
            return nodes.find(n => {
                const dist = Math.sqrt((n.x - x)**2 + (n.y - y)**2);
                return dist < 15;
            });
        }

        function isAdjacent(idx1, idx2) {
            const r1 = Math.floor(idx1 / cols);
            const c1 = idx1 % cols;
            const r2 = Math.floor(idx2 / cols);
            const c2 = idx2 % cols;
            return (Math.abs(r1-r2) + Math.abs(c1-c2)) === 1;
        }

        function corruptionTurn() {
            if (gameWon || gameLost) return;
            
            // Corruption chases player
            const head = corruptionPath[corruptionPath.length-1];
            const target = playerPath[playerPath.length-1];
            
            // Find valid moves for corruption
            const neighbors = [];
            // Up
            if (head >= cols) neighbors.push(head - cols);
            // Down
            if (head < nodes.length - cols) neighbors.push(head + cols);
            // Left
            if (head % cols !== 0) neighbors.push(head - 1);
            // Right
            if ((head + 1) % cols !== 0) neighbors.push(head + 1);

            // Filter out visited by corruption (optional, maybe it can retrace?)
            // Let's say it can't go where it already is
            const valid = neighbors.filter(n => !corruptionPath.includes(n));

            if (valid.length === 0) return; // Stuck

            // Simple AI: Pick neighbor closest to player head
            let bestMove = valid[0];
            let minDist = 9999;
            
            valid.forEach(v => {
                const n = nodes[v];
                const t = nodes[target];
                const d = Math.sqrt((n.x - t.x)**2 + (n.y - t.y)**2);
                if (d < minDist) {
                    minDist = d;
                    bestMove = v;
                }
            });

            corruptionPath.push(bestMove);
            nodes[bestMove].state = 'corrupted';

            // Check collision
            if (bestMove === target || playerPath.includes(bestMove)) {
                gameOver(false);
            }
        }

        function gameOver(win) {
            isPlaying = false;
            gameWon = win;
            gameLost = !win;
            if (win) {
                statusEl.innerText = "SYSTEM SECURED";
                statusEl.style.color = "#00f3ff";
            } else {
                statusEl.innerText = "CRITICAL FAILURE";
                statusEl.style.color = "#ff2a2a";
            }
            startBtn.style.display = 'block';
        }

        canvas.addEventListener('mousedown', (e) => {
            if (!isPlaying) return;

            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const node = getClickedNode(x, y);
            if (node) {
                // Add ripple
                ripples.push({x: node.x, y: node.y, radius: 5, alpha: 1});

                // Game Logic
                const lastNodeIdx = playerPath[playerPath.length-1];
                
                // If clicked adjacent and not visited
                if (isAdjacent(lastNodeIdx, node.index) && !playerPath.includes(node.index)) {
                    playerPath.push(node.index);
                    node.state = 'player';
                    
                    if (node.index === nodes.length - 1) {
                        gameOver(true);
                        draw(); // Final draw
                    } else {
                        corruptionTurn();
                    }
                }
            }
        });

        startBtn.addEventListener('click', () => {
            generateGrid();
            playerPath = [0];
            corruptionPath = [Math.floor(nodes.length/2)]; // Start corruption in middle
            
            // Reset states
            nodes.forEach(n => n.state = 'neutral');
            nodes[0].state = 'player';
            nodes[nodes.length-1].state = 'end';
            nodes[corruptionPath[0]].state = 'corrupted';

            isPlaying = true;
            gameWon = false;
            gameLost = false;
            statusEl.innerText = "BREACH IN PROGRESS...";
            statusEl.style.color = "#ffbf00";
            startBtn.style.display = 'none';
            
            draw();
        });

        // Initial draw
        generateGrid();
        draw();
    }
});
