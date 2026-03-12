const TILE_SIZE = 32;
const GRAVITY = 800;
const PLAYER_SPEED = 160;
const JUMP_FORCE = -350;

const BLOCK_TYPES = {
    grass: { color: 0x5C9E4A, name: 'Grass', border: 0x3D6B32, topColor: 0x7BC95C },
    dirt: { color: 0x8B5A2B, name: 'Dirt', border: 0x5C3D1E },
    stone: { color: 0x7D7D7D, name: 'Stone', border: 0x555555 },
    wood: { color: 0x8B5A2B, name: 'Wood', border: 0x5C3D1E, plank: 0xA06834 },
    glass: { color: 0xADD8E6, name: 'Glass', border: 0x87CEEB, alpha: 0.4 },
    leaves: { color: 0x4A8F3C, name: 'Leaves', border: 0x2E6B24 },
    brick: { color: 0xA0522D, name: 'Brick', border: 0x6B3718 }
};

const LEVELS = [
    {
        name: "Green Valley",
        description: "A peaceful starting land",
        stars: [
            { x: 200, y: 500 },
            { x: 500, y: 450 },
            { x: 800, y: 400 }
        ],
        platforms: [
            { x: 0, width: 80, baseY: 568 }
        ],
        trees: [8, 25, 40, 55, 70],
        houses: [],
        floatingPlatforms: []
    },
    {
        name: "Hilltop Heights",
        description: "Climb the mountains",
        stars: [
            { x: 300, y: 450 },
            { x: 600, y: 350 },
            { x: 900, y: 250 }
        ],
        platforms: [
            { x: 0, width: 15, baseY: 568 },
            { x: 15, width: 10, baseY: 536 },
            { x: 25, width: 15, baseY: 568 },
            { x: 40, width: 10, baseY: 504 },
            { x: 50, width: 30, baseY: 568 }
        ],
        trees: [5, 65],
        houses: [{ x: 55, baseY: 536 }],
        floatingPlatforms: [
            { x: 30, y: 450, width: 2 },
            { x: 45, y: 380, width: 2 },
            { x: 60, y: 300, width: 2 }
        ]
    },
    {
        name: "Sky Islands",
        description: "Jump between floating platforms",
        stars: [
            { x: 400, y: 400 },
            { x: 700, y: 300 },
            { x: 1000, y: 200 }
        ],
        platforms: [
            { x: 0, width: 8, baseY: 568 },
            { x: 72, width: 8, baseY: 568 }
        ],
        trees: [2, 75],
        houses: [],
        floatingPlatforms: [
            { x: 12, y: 500, width: 2 },
            { x: 22, y: 440, width: 2 },
            { x: 32, y: 380, width: 2 },
            { x: 42, y: 320, width: 2 },
            { x: 52, y: 260, width: 2 },
            { x: 62, y: 200, width: 2 }
        ]
    },
    {
        name: "Forest Maze",
        description: "Navigate through dense forests",
        stars: [
            { x: 250, y: 500 },
            { x: 600, y: 450 },
            { x: 1000, y: 400 }
        ],
        platforms: [
            { x: 0, width: 80, baseY: 568 }
        ],
        trees: [3, 8, 12, 18, 25, 32, 38, 45, 52, 58, 65, 72, 78],
        houses: [{ x: 20, baseY: 536 }, { x: 50, baseY: 536 }],
        floatingPlatforms: [
            { x: 15, y: 450, width: 2 },
            { x: 35, y: 420, width: 2 },
            { x: 55, y: 450, width: 2 }
        ]
    },
    {
        name: "Desert Oasis",
        description: "Build across sand and water",
        stars: [
            { x: 300, y: 500 },
            { x: 650, y: 450 },
            { x: 1000, y: 400 }
        ],
        platforms: [
            { x: 0, width: 20, baseY: 568 },
            { x: 25, width: 15, baseY: 568 },
            { x: 45, width: 10, baseY: 536 },
            { x: 60, width: 20, baseY: 568 }
        ],
        trees: [5, 70],
        houses: [{ x: 30, baseY: 536 }],
        floatingPlatforms: [
            { x: 22, y: 500, width: 2 },
            { x: 42, y: 480, width: 2 },
            { x: 52, y: 420, width: 2 }
        ],
        water: [{ x: 20, width: 5 }]
    },
    {
        name: "Castle Kingdom",
        description: "The ultimate building challenge",
        stars: [
            { x: 400, y: 180 },
            { x: 700, y: 180 },
            { x: 1000, y: 180 }
        ],
        platforms: [
            { x: 0, width: 10, baseY: 568 },
            { x: 15, width: 8, baseY: 504 },
            { x: 28, width: 8, baseY: 440 },
            { x: 41, width: 8, baseY: 376 },
            { x: 54, width: 8, baseY: 312 },
            { x: 67, width: 13, baseY: 568 }
        ],
        trees: [2, 75],
        houses: [],
        floatingPlatforms: [
            { x: 11, y: 440, width: 2 },
            { x: 24, y: 376, width: 2 },
            { x: 37, y: 312, width: 2 },
            { x: 50, y: 248, width: 2 }
        ],
        castles: [{ x: 70, baseY: 536 }]
    }
];

let gameState = {
    currentLevel: 0,
    totalScore: 0,
    levelScores: [0, 0, 0, 0, 0, 0],
    completedLevels: []
};

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.player = null;
        this.blocks = [];
        this.selectedBlock = 'grass';
        this.cursors = null;
        this.lastPlacedTime = 0;
        this.isMovingLeft = false;
        this.isMovingRight = false;
        this.jumpKey = null;
        this.collectibles = [];
        this.collectedStars = 0;
        this.levelStars = 0;
        this.levelComplete = false;
    }

    preload() {
        this.createBlockTextures();
        this.createPlayerTexture();
    }

    createBlockTextures() {
        Object.keys(BLOCK_TYPES).forEach(key => {
            const block = BLOCK_TYPES[key];
            
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            
            graphics.fillStyle(block.color);
            graphics.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            
            if (key === 'grass') {
                graphics.fillStyle(block.topColor);
                graphics.fillRect(0, 0, TILE_SIZE, 8);
            }
            
            if (key === 'wood') {
                graphics.lineStyle(1, 0x4A3520);
                graphics.lineBetween(8, 0, 8, TILE_SIZE);
                graphics.lineBetween(24, 0, 24, TILE_SIZE);
            }
            
            if (key === 'brick') {
                graphics.lineStyle(1, 0x6B3718);
                graphics.lineBetween(0, 8, TILE_SIZE, 8);
                graphics.lineBetween(16, 8, 16, 16);
                graphics.lineBetween(8, 16, 8, 24);
                graphics.lineBetween(24, 16, 24, 24);
            }
            
            graphics.lineStyle(1, block.border);
            graphics.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
            
            graphics.lineStyle(1, 0xFFFFFF, 0.15);
            graphics.beginPath();
            graphics.moveTo(2, 2);
            graphics.lineTo(10, 10);
            graphics.strokePath();
            
            graphics.generateTexture(key, TILE_SIZE, TILE_SIZE);
            graphics.destroy();
        });
    }

    createPlayerTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        graphics.fillStyle(0xCCCCCC);
        graphics.fillRect(4, 4, 24, 20);
        
        graphics.fillStyle(0xDDDDDD);
        graphics.fillRect(6, 6, 20, 16);
        
        graphics.fillStyle(0xFF4444);
        graphics.fillRect(4, 24, 24, 16);
        
        graphics.lineStyle(2, 0xAA0000);
        graphics.strokeRect(4, 24, 24, 16);
        
        graphics.fillStyle(0x333333);
        graphics.fillRect(0, 28, 8, 14);
        graphics.fillRect(24, 28, 8, 14);
        
        graphics.fillStyle(0x333333);
        graphics.fillRect(6, 40, 8, 12);
        graphics.fillRect(18, 40, 8, 12);
        
        graphics.fillStyle(0x000000);
        graphics.fillRect(8, 10, 5, 5);
        graphics.fillRect(19, 10, 5, 5);
        
        graphics.fillStyle(0xFFFFFF);
        graphics.fillRect(9, 11, 2, 2);
        graphics.fillRect(20, 11, 2, 2);
        
        graphics.fillStyle(0x000000);
        graphics.fillRect(10, 18, 12, 3);
        
        graphics.fillStyle(0xFFFFFF);
        graphics.fillRect(12, 18, 3, 3);
        graphics.fillRect(17, 18, 3, 3);
        
        graphics.generateTexture('player', 32, 56);
        graphics.destroy();
        
        const starGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        starGraphics.fillStyle(0xFFD700);
        starGraphics.fillCircle(16, 16, 12);
        
        starGraphics.fillStyle(0xFFEC8B);
        starGraphics.fillCircle(16, 16, 8);
        
        starGraphics.fillStyle(0xFFFFFF);
        starGraphics.fillCircle(12, 12, 3);
        
        starGraphics.generateTexture('star', 32, 32);
        starGraphics.destroy();
        
        const flagGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        flagGraphics.fillStyle(0x8B4513);
        flagGraphics.fillRect(12, 10, 6, 54);
        
        flagGraphics.fillStyle(0x32CD32);
        flagGraphics.fillTriangle(18, 12, 18, 32, 38, 22);
        
        flagGraphics.generateTexture('flag', 40, 64);
        flagGraphics.destroy();
        
        const hoverGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        hoverGraphics.fillStyle(0x44DDFF);
        hoverGraphics.fillRect(4, 4, 24, 20);
        
        hoverGraphics.fillStyle(0x66EEFF);
        hoverGraphics.fillRect(6, 6, 20, 16);
        
        hoverGraphics.fillStyle(0xFF6666);
        hoverGraphics.fillRect(4, 24, 24, 16);
        
        hoverGraphics.lineStyle(2, 0xCC0000);
        hoverGraphics.strokeRect(4, 24, 24, 16);
        
        hoverGraphics.fillStyle(0x555555);
        hoverGraphics.fillRect(0, 28, 8, 14);
        hoverGraphics.fillRect(24, 28, 8, 14);
        
        hoverGraphics.fillStyle(0x555555);
        hoverGraphics.fillRect(6, 40, 8, 12);
        hoverGraphics.fillRect(18, 40, 8, 12);
        
        hoverGraphics.fillStyle(0x000000);
        hoverGraphics.fillRect(8, 10, 5, 5);
        hoverGraphics.fillRect(19, 10, 5, 5);
        
        hoverGraphics.fillStyle(0xFFFFFF);
        hoverGraphics.fillRect(9, 11, 2, 2);
        hoverGraphics.fillRect(20, 11, 2, 2);
        
        hoverGraphics.fillStyle(0x000000);
        hoverGraphics.fillRect(10, 18, 12, 3);
        
        hoverGraphics.fillStyle(0xFFFFFF);
        hoverGraphics.fillRect(12, 18, 3, 3);
        hoverGraphics.fillRect(17, 18, 3, 3);
        
        hoverGraphics.generateTexture('player-hover', 32, 56);
        hoverGraphics.destroy();
    }

    create() {
        this.cameras.main.setBackgroundColor('#5BA3D0');
        
        this.physics.world.setBounds(0, 0, 2400, 800);
        
        this.collectedStars = 0;
        this.levelStars = LEVELS[gameState.currentLevel].stars.length;
        
        this.createWorld();
        this.createCollectibles();
        this.createEndFlag();
        this.createPlayer();
        this.createHUD();
        this.createToolbar();
        this.setupInput();
        this.setupSounds();
        
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
        this.cameras.main.setBounds(0, 0, 2400, 720);
        
        this.loadWorld();
    }

    createWorld() {
        this.platforms = this.physics.add.staticGroup();
        
        const level = LEVELS[gameState.currentLevel];
        
        level.platforms.forEach(platform => {
            for (let x = platform.x; x < platform.x + platform.width; x++) {
                const grass = this.platforms.create(x * TILE_SIZE + TILE_SIZE/2, platform.baseY, 'grass');
                grass.refreshBody();
                
                for (let y = 1; y < 4; y++) {
                    const dirt = this.platforms.create(x * TILE_SIZE + TILE_SIZE/2, platform.baseY + y * TILE_SIZE, 'dirt');
                    dirt.refreshBody();
                }
            }
        });
        
        level.trees.forEach(x => this.createTree(x, 568));
        
        level.houses.forEach(h => this.createHouse(h.x, h.baseY));
        
        level.floatingPlatforms.forEach(p => {
            for (let i = 0; i < p.width; i++) {
                const platform = this.platforms.create(
                    p.x * TILE_SIZE + i * TILE_SIZE + TILE_SIZE/2,
                    p.y,
                    'stone'
                );
                platform.refreshBody();
            }
        });
        
        if (level.water) {
            level.water.forEach(w => {
                this.createWaterPool(w.x, 568, w.width);
            });
        }
        
        if (level.castles) {
            level.castles.forEach(c => this.createCastle(c.x, c.baseY));
        }
    }

    createCollectibles() {
        const level = LEVELS[gameState.currentLevel];
        
        level.stars.forEach(starData => {
            const star = this.physics.add.sprite(starData.x, starData.y, 'star');
            star.setBounce(0.2);
            star.setCollideWorldBounds(true);
            
            this.tweens.add({
                targets: star,
                y: starData.y - 10,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            this.physics.add.overlap(this.player, star, this.collectStar, null, this);
            
            this.collectibles.push(star);
        });
    }

    createEndFlag() {
        const level = LEVELS[gameState.currentLevel];
        
        const lastPlatform = level.platforms[level.platforms.length - 1];
        const flagX = (lastPlatform.x + lastPlatform.width - 2) * TILE_SIZE;
        const flagY = lastPlatform.baseY - TILE_SIZE;
        
        const flag = this.physics.add.sprite(flagX, flagY, 'flag');
        flag.setImmovable(true);
        flag.body.allowGravity = false;
        
        this.physics.add.overlap(this.player, flag, this.reachFlag, null, this);
        
        this.endFlag = flag;
    }

    collectStar(player, star) {
        star.disableBody(true, true);
        
        this.collectedStars++;
        
        const score = 100;
        gameState.totalScore += score;
        gameState.levelScores[gameState.currentLevel] += score;
        
        this.showScorePopup(star.x, star.y, `+${score}`);
        this.updateHUD();
        
        this.playCollectSound();
        
        if (this.collectedStars >= this.levelStars) {
            this.showMessage('All stars collected! Reach the flag!');
        }
    }

    reachFlag(player, flag) {
        if (!this.levelComplete) {
            this.levelComplete = true;
            
            const starBonus = this.collectedStars * 50;
            const levelScore = gameState.levelScores[gameState.currentLevel] + starBonus;
            
            gameState.totalScore += starBonus;
            gameState.levelScores[gameState.currentLevel] = levelScore;
            
            if (!gameState.completedLevels.includes(gameState.currentLevel)) {
                gameState.completedLevels.push(gameState.currentLevel);
            }
            
            this.saveProgress();
            
            this.showLevelComplete(levelScore);
        }
    }

    showScorePopup(x, y, text) {
        const popup = this.add.text(x, y, text, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 3
        });
        popup.setOrigin(0.5);
        
        this.tweens.add({
            targets: popup,
            y: y - 40,
            alpha: 0,
            duration: 1000,
            onComplete: () => popup.destroy()
        });
    }

    showLevelComplete(score) {
        const level = LEVELS[gameState.currentLevel];
        
        const overlay = this.add.rectangle(240, 360, 400, 300, 0x000000, 0.8);
        overlay.setScrollFactor(0);
        overlay.setDepth(200);
        
        const completeText = this.add.text(240, 280, 'LEVEL COMPLETE!', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '18px',
            color: '#32CD32',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        
        const scoreText = this.add.text(240, 330, `Score: ${score}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#FFD700'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        
        const nextBtn = this.add.text(240, 400, 'NEXT LEVEL', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#FFFFFF',
            backgroundColor: '#32CD32',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(201);
        
        nextBtn.on('pointerdown', () => {
            this.goToNextLevel();
        });
        
        this.levelCompleteOverlay = { overlay, completeText, scoreText, nextBtn };
    }

    goToNextLevel() {
        if (gameState.currentLevel < LEVELS.length - 1) {
            gameState.currentLevel++;
            this.scene.restart();
        } else {
            this.showAllLevelsComplete();
        }
    }

    showAllLevelsComplete() {
        if (this.levelCompleteOverlay) {
            const { overlay, completeText, scoreText, nextBtn } = this.levelCompleteOverlay;
            overlay.destroy();
            completeText.destroy();
            scoreText.destroy();
            nextBtn.destroy();
        }
        
        const overlay = this.add.rectangle(240, 360, 400, 350, 0x000000, 0.9);
        overlay.setScrollFactor(0);
        overlay.setDepth(200);
        
        const title = this.add.text(240, 260, 'YOU WIN!', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '24px',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        
        const totalScore = this.add.text(240, 320, `Total Score: ${gameState.totalScore}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '14px',
            color: '#FFFFFF'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        
        const restartBtn = this.add.text(240, 400, 'PLAY AGAIN', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#FFFFFF',
            backgroundColor: '#FF8C00',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(201);
        
        restartBtn.on('pointerdown', () => {
            gameState.currentLevel = 0;
            gameState.totalScore = 0;
            gameState.levelScores = [0, 0, 0, 0, 0, 0];
            gameState.completedLevels = [];
            this.scene.restart();
        });
    }

    playCollectSound() {
        if (!this.soundContext) return;
        
        try {
            const oscillator = this.soundContext.createOscillator();
            const gainNode = this.soundContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.soundContext.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, this.soundContext.currentTime);
            oscillator.frequency.setValueAtTime(1100, this.soundContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(1320, this.soundContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.2, this.soundContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.soundContext.currentTime + 0.3);
            
            oscillator.start(this.soundContext.currentTime);
            oscillator.stop(this.soundContext.currentTime + 0.3);
        } catch (e) {}
    }

    saveProgress() {
        localStorage.setItem('pixelbuild-gamestate', JSON.stringify(gameState));
    }

    loadProgress() {
        const saved = localStorage.getItem('pixelbuild-gamestate');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                gameState = { ...gameState, ...data };
            } catch (e) {
                console.log('Could not load progress');
            }
        }
    }

    createTree(x, baseY) {
        for (let y = 0; y < 4; y++) {
            const trunk = this.platforms.create(x * TILE_SIZE + TILE_SIZE/2, baseY - TILE_SIZE - y * TILE_SIZE, 'wood');
            trunk.refreshBody();
        }
        
        for (let lx = 0; lx < 3; lx++) {
            for (let ly = 0; ly < 2; ly++) {
                const leaf = this.platforms.create(
                    x * TILE_SIZE + TILE_SIZE/2 + (lx - 1) * TILE_SIZE,
                    baseY - TILE_SIZE * 5 - ly * TILE_SIZE,
                    'leaves'
                );
                leaf.refreshBody();
            }
        }
        const leafTop = this.platforms.create(x * TILE_SIZE + TILE_SIZE/2, baseY - TILE_SIZE * 7, 'leaves');
        leafTop.refreshBody();
    }

    createStoneFormation(x, baseY) {
        const stones = [
            { dx: 0, dy: 0, scale: 1 },
            { dx: 1, dy: 0, scale: 0.8 },
            { dx: -1, dy: 0, scale: 0.9 },
            { dx: 0, dy: -1, scale: 0.7 }
        ];
        
        stones.forEach(s => {
            const stone = this.platforms.create(
                x * TILE_SIZE + TILE_SIZE/2 + s.dx * TILE_SIZE,
                baseY - TILE_SIZE + s.dy * TILE_SIZE,
                'stone'
            );
            stone.setScale(s.scale);
            stone.refreshBody();
        });
    }

    createHouse(x, baseY) {
        for (let wx = 0; wx < 4; wx++) {
            const wallLeft = this.platforms.create(
                x * TILE_SIZE + wx * TILE_SIZE + TILE_SIZE/2,
                baseY,
                'wood'
            );
            wallLeft.refreshBody();
            
            const wallRight = this.platforms.create(
                x * TILE_SIZE + wx * TILE_SIZE + TILE_SIZE/2,
                baseY - TILE_SIZE,
                'wood'
            );
            wallRight.refreshBody();
        }
        
        const doorX = x * TILE_SIZE + TILE_SIZE * 2 + TILE_SIZE/2;
        for (let dy = 0; dy < 2; dy++) {
            const door = this.platforms.create(
                doorX,
                baseY - dy * TILE_SIZE - TILE_SIZE/2,
                'wood'
            );
            door.refreshBody();
        }
        
        for (let rx = 0; rx < 3; rx++) {
            const roofRight = this.platforms.create(
                x * TILE_SIZE + TILE_SIZE + rx * TILE_SIZE + TILE_SIZE/2,
                baseY - TILE_SIZE * 2 - TILE_SIZE/2,
                'brick'
            );
            roofRight.refreshBody();
            
            const roofLeft = this.platforms.create(
                x * TILE_SIZE + rx * TILE_SIZE + TILE_SIZE/2,
                baseY - TILE_SIZE * 2 - TILE_SIZE/2,
                'brick'
            );
            roofLeft.refreshBody();
        }
        
        const glassX1 = x * TILE_SIZE + TILE_SIZE/2;
        const glass1 = this.platforms.create(glassX1, baseY - TILE_SIZE/2, 'glass');
        glass1.refreshBody();
        
        const glassX2 = x * TILE_SIZE + TILE_SIZE * 3 + TILE_SIZE/2;
        const glass2 = this.platforms.create(glassX2, baseY - TILE_SIZE/2, 'glass');
        glass2.refreshBody();
    }

    createFloatingPlatforms() {
        const platformData = [
            { x: 30, y: 450, width: 2 },
            { x: 40, y: 400, width: 2 },
            { x: 50, y: 350, width: 3 },
            { x: 60, y: 300, width: 2 },
            { x: 70, y: 280, width: 2 }
        ];
        
        platformData.forEach(p => {
            for (let i = 0; i < p.width; i++) {
                const platform = this.platforms.create(
                    p.x * TILE_SIZE + i * TILE_SIZE + TILE_SIZE/2,
                    p.y,
                    'stone'
                );
                platform.refreshBody();
            }
        });
    }

    createWaterPool(x, baseY, width = 5) {
        const waterY = baseY + TILE_SIZE;
        
        for (let wx = 0; wx < width; wx++) {
            const water = this.platforms.create(
                x * TILE_SIZE + wx * TILE_SIZE + TILE_SIZE/2,
                waterY,
                'glass'
            );
            water.setAlpha(0.6);
            water.refreshBody();
        }
    }

    createCastle(x, baseY) {
        for (let wy = 0; wy < 4; wy++) {
            for (let wx = 0; wx < 6; wx++) {
                if (wy === 3 && (wx === 1 || wx === 2 || wx === 3 || wx === 4)) continue;
                
                const block = this.platforms.create(
                    x * TILE_SIZE + wx * TILE_SIZE + TILE_SIZE/2,
                    baseY - wy * TILE_SIZE,
                    'stone'
                );
                block.refreshBody();
            }
        }
        
        for (let tw = 0; tw < 2; tw++) {
            const tower = this.platforms.create(
                x * TILE_SIZE + tw * 5 * TILE_SIZE + TILE_SIZE/2,
                baseY - 4 * TILE_SIZE,
                'brick'
            );
            tower.refreshBody();
            
            const towerTop = this.platforms.create(
                x * TILE_SIZE + tw * 5 * TILE_SIZE + TILE_SIZE/2,
                baseY - 5 * TILE_SIZE,
                'brick'
            );
            towerTop.refreshBody();
        }
    }

    createPlayer() {
        this.player = this.physics.add.sprite(100, 450, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.setBounce(0.1);
        this.player.setGravityY(GRAVITY);
        this.player.body.setSize(24, 50);
        this.player.body.setOffset(4, 4);
        
        this.createWalkAnimation();
        
        this.physics.add.collider(this.player, this.platforms);
    }

    createWalkAnimation() {
        const frames = [];
        
        for (let i = 0; i < 4; i++) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            
            graphics.fillStyle(0xCCCCCC);
            graphics.fillRect(4, 4, 24, 20);
            
            graphics.fillStyle(0xDDDDDD);
            graphics.fillRect(6, 6, 20, 16);
            
            graphics.fillStyle(0xFF4444);
            graphics.fillRect(4, 24, 24, 16);
            
            graphics.lineStyle(2, 0xAA0000);
            graphics.strokeRect(4, 24, 24, 16);
            
            const legOffset = Math.sin(i * Math.PI / 2) * 4;
            
            graphics.fillStyle(0x333333);
            graphics.fillRect(2 - legOffset/2, 28, 8, 14);
            graphics.fillRect(22 + legOffset/2, 28, 8, 14);
            
            graphics.fillStyle(0x333333);
            graphics.fillRect(6 - legOffset, 40, 8, 12);
            graphics.fillRect(18 + legOffset, 40, 8, 12);
            
            graphics.fillStyle(0x000000);
            graphics.fillRect(8, 10, 5, 5);
            graphics.fillRect(19, 10, 5, 5);
            
            graphics.fillStyle(0xFFFFFF);
            graphics.fillRect(9, 11, 2, 2);
            graphics.fillRect(20, 11, 2, 2);
            
            graphics.fillStyle(0x000000);
            graphics.fillRect(10, 18, 12, 3);
            
            graphics.fillStyle(0xFFFFFF);
            graphics.fillRect(12, 18, 3, 3);
            graphics.fillRect(17, 18, 3, 3);
            
            graphics.generateTexture(`walk_${i}`, 32, 56);
            graphics.destroy();
        }
        
        this.anims.create({
            key: 'walk',
            frames: [
                { key: 'walk_0' },
                { key: 'walk_1' },
                { key: 'walk_2' },
                { key: 'walk_3' }
            ],
            frameRate: 10,
            repeat: -1
        });
    }

    createHUD() {
        const level = LEVELS[gameState.currentLevel];
        
        const hudBg = this.add.graphics();
        hudBg.fillStyle(0x000000, 0.5);
        hudBg.fillRect(0, 0, 480, 60);
        
        this.add.text(15, 10, `Level ${gameState.currentLevel + 1}: ${level.name}`, {
            fontSize: '10px',
            color: '#FFFFFF',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0).setDepth(100);
        
        this.add.text(15, 28, level.description, {
            fontSize: '8px',
            color: '#AAAAAA',
            fontFamily: '"Press Start 2P", monospace'
        }).setScrollFactor(0).setDepth(100);
        
        this.add.text(350, 10, '⭐', {
            fontSize: '16px'
        }).setScrollFactor(0).setDepth(100);
        
        this.scoreText = this.add.text(375, 12, `${this.collectedStars}/${this.levelStars}`, {
            fontSize: '12px',
            color: '#FFD700',
            fontFamily: '"Press Start 2P", monospace',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.scoreText.setScrollFactor(0);
        this.scoreText.setDepth(100);
        
        this.totalScoreText = this.add.text(350, 32, `Total: ${gameState.totalScore}`, {
            fontSize: '8px',
            color: '#FFFFFF',
            fontFamily: '"Press Start 2P", monospace'
        });
        this.totalScoreText.setScrollFactor(0);
        this.totalScoreText.setDepth(100);
        
        const levelsBtn = this.add.text(440, 42, '📊', {
            fontSize: '16px'
        }).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(100);
        
        levelsBtn.on('pointerdown', () => {
            this.showLevelSelect();
        });
    }

    updateHUD() {
        if (this.scoreText) {
            this.scoreText.setText(`${this.collectedStars}/${this.levelStars}`);
        }
        if (this.totalScoreText) {
            this.totalScoreText.setText(`Total: ${gameState.totalScore}`);
        }
    }

    showLevelSelect() {
        this.scene.pause();
        
        const overlay = this.add.rectangle(240, 360, 450, 500, 0x000000, 0.95);
        overlay.setScrollFactor(0);
        overlay.setDepth(300);
        
        const title = this.add.text(240, 60, 'SELECT LEVEL', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '18px',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        
        const totalScore = this.add.text(240, 95, `Total Score: ${gameState.totalScore}`, {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '10px',
            color: '#FFFFFF'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        
        LEVELS.forEach((level, index) => {
            const completed = gameState.completedLevels.includes(index);
            const isCurrent = index === gameState.currentLevel;
            const score = gameState.levelScores[index];
            
            const btnY = 150 + index * 55;
            
            const btnBg = this.add.graphics();
            btnBg.fillStyle(completed ? 0x32CD32 : (isCurrent ? 0xFFD700 : 0x555555), 1);
            btnBg.fillRoundedRect(70, btnY - 20, 340, 45, 10);
            btnBg.setScrollFactor(0);
            btnBg.setDepth(301);
            
            const levelNum = this.add.text(90, btnY, `${index + 1}`, {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '14px',
                color: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(302);
            
            const levelName = this.add.text(130, btnY - 8, level.name, {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '10px',
                color: '#FFFFFF'
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(302);
            
            const levelScore = this.add.text(130, btnY + 8, score > 0 ? `Score: ${score}` : 'Not completed', {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '8px',
                color: completed ? '#90EE90' : '#AAAAAA'
            }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(302);
            
            const checkmark = completed ? '✓' : (isCurrent ? '▶' : '○');
            const checkText = this.add.text(380, btnY, checkmark, {
                fontSize: '16px',
                color: completed ? '#FFFFFF' : '#888888'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(302);
            
            const hitArea = this.add.rectangle(240, btnY, 340, 45, 0x000000, 0);
            hitArea.setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(303);
            
            hitArea.on('pointerdown', () => {
                gameState.currentLevel = index;
                overlay.destroy();
                title.destroy();
                totalScore.destroy();
                this.scene.resume();
                this.scene.restart();
            });
        });
        
        const backBtn = this.add.text(240, 610, 'BACK', {
            fontFamily: '"Press Start 2P", cursive',
            fontSize: '12px',
            color: '#FFFFFF',
            backgroundColor: '#FF4444',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(301);
        
        backBtn.on('pointerdown', () => {
            overlay.destroy();
            title.destroy();
            totalScore.destroy();
            this.scene.resume();
        });
    }

    createToolbar() {
        const toolbarY = 650;
        
        const toolbarBg = this.add.graphics();
        toolbarBg.fillStyle(0x1A1A1A, 0.9);
        toolbarBg.fillRoundedRect(10, toolbarY - 10, 460, 60, 10);
        toolbarBg.lineStyle(2, 0x555555);
        toolbarBg.strokeRoundedRect(10, toolbarY - 10, 460, 60, 10);
        
        const blockKeys = Object.keys(BLOCK_TYPES);
        const buttonSize = 44;
        const spacing = 8;
        const totalWidth = blockKeys.length * buttonSize + (blockKeys.length - 1) * spacing;
        const startX = (480 - totalWidth) / 2;
        
        this.toolbarButtons = [];
        
        blockKeys.forEach((key, index) => {
            const x = startX + index * (buttonSize + spacing);
            const y = toolbarY + 20;
            
            const btn = this.add.container(x, y);
            
            const bg = this.add.graphics();
            
            if (key === this.selectedBlock) {
                bg.fillStyle(0xFFFFFF, 0.4);
                bg.fillRoundedRect(-buttonSize/2 - 3, -buttonSize/2 - 3, buttonSize + 6, buttonSize + 6, 8);
            }
            
            bg.fillStyle(0x333333, 1);
            bg.fillRoundedRect(-buttonSize/2, -buttonSize/2, buttonSize, buttonSize, 6);
            
            const blockImg = this.add.image(0, 0, key);
            blockImg.setDisplaySize(buttonSize - 8, buttonSize - 8);
            
            const label = this.add.text(0, buttonSize/2 + 4, key.charAt(0).toUpperCase(), {
                fontSize: '8px',
                color: '#CCCCCC',
                fontFamily: 'monospace'
            }).setOrigin(0.5);
            
            btn.add([bg, blockImg, label]);
            btn.setSize(buttonSize, buttonSize);
            btn.setInteractive({ useHandCursor: true });
            
            btn.on('pointerdown', () => {
                this.selectBlock(key);
            });
            
            btn.setScrollFactor(0);
            btn.setDepth(50);
            
            this.toolbarButtons.push({ container: btn, key: key });
        });
        
        this.selectedBg = this.add.graphics();
        this.selectedBg.setScrollFactor(0);
        this.selectedBg.setDepth(49);
        this.updateSelectedIndicator();
        
        const saveIcon = this.add.text(450, toolbarY + 20, '💾', {
            fontSize: '20px'
        }).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(150);
 saveIcon.on('pointerdown', () => {
            this.saveWorld();
            this.showMessage('World Saved!');
        });
        
        const menuIcon = this.add.text(30, toolbarY + 20, '🏠', {
            fontSize: '20px'
        }).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(150);
        menuIcon.on('pointerdown', () => {
            this.saveWorld();
            this.scene.pause();
            document.getElementById('start-screen').classList.remove('hidden');
        });
    }

    updateSelectedIndicator() {
        this.selectedBg.clear();
        
        const blockKeys = Object.keys(BLOCK_TYPES);
        const buttonSize = 44;
        const spacing = 8;
        const toolbarY = 650;
        const totalWidth = blockKeys.length * buttonSize + (blockKeys.length - 1) * spacing;
        const startX = (480 - totalWidth) / 2;
        
        const index = blockKeys.indexOf(this.selectedBlock);
        const x = startX + index * (buttonSize + spacing);
        const y = toolbarY + 20;
        
        this.selectedBg.lineStyle(3, 0xFFD700);
        this.selectedBg.strokeRoundedRect(x - buttonSize/2 - 4, y - buttonSize/2 - 4, buttonSize + 8, buttonSize + 8, 8);
    }

    selectBlock(key) {
        this.selectedBlock = key;
        this.updateSelectedIndicator();
        
        this.toolbarButtons.forEach(btn => {
            const bg = btn.container.list[0];
            bg.clear();
            
            if (btn.key === key) {
                bg.fillStyle(0xFFFFFF, 0.4);
                bg.fillRoundedRect(-25, -25, 50, 50, 8);
            }
            
            bg.fillStyle(0x333333, 1);
            bg.fillRoundedRect(-22, -22, 44, 44, 6);
        });
        
        this.playPlaceSound();
    }

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        
        this.input.keyboard.on('keydown-A', () => { this.isMovingLeft = true; });
        this.input.keyboard.on('keyup-A', () => { this.isMovingLeft = false; });
        this.input.keyboard.on('keydown-D', () => { this.isMovingRight = true; });
        this.input.keyboard.on('keyup-D', () => { this.isMovingRight = false; });
        this.input.keyboard.on('keydown-W', () => { this.tryJump(); });
        this.input.keyboard.on('keydown-SPACE', () => { this.tryJump(); });
        
        this.input.on('pointerdown', (pointer) => {
            if (pointer.y > 600) return;
            this.handleTap(pointer);
        });
        
        this.input.on('pointerup', () => {
        });
    }

    setupSounds() {
        this.soundContext = null;
        try {
            this.soundContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    playPlaceSound() {
        if (!this.soundContext) return;
        
        try {
            const oscillator = this.soundContext.createOscillator();
            const gainNode = this.soundContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.soundContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.soundContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.soundContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, this.soundContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.soundContext.currentTime + 0.1);
            
            oscillator.start(this.soundContext.currentTime);
            oscillator.stop(this.soundContext.currentTime + 0.1);
        } catch (e) {}
    }

    playRemoveSound() {
        if (!this.soundContext) return;
        
        try {
            const oscillator = this.soundContext.createOscillator();
            const gainNode = this.soundContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.soundContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(200, this.soundContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, this.soundContext.currentTime + 0.15);
            
            gainNode.gain.setValueAtTime(0.2, this.soundContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.soundContext.currentTime + 0.15);
            
            oscillator.start(this.soundContext.currentTime);
            oscillator.stop(this.soundContext.currentTime + 0.15);
        } catch (e) {}
    }

    playJumpSound() {
        if (!this.soundContext) return;
        
        try {
            const oscillator = this.soundContext.createOscillator();
            const gainNode = this.soundContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.soundContext.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(300, this.soundContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(600, this.soundContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.2, this.soundContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.soundContext.currentTime + 0.1);
            
            oscillator.start(this.soundContext.currentTime);
            oscillator.stop(this.soundContext.currentTime + 0.1);
        } catch (e) {}
    }

    tryJump() {
        if (this.player.body.touching.down || this.player.body.blocked.down) {
            this.player.setVelocityY(JUMP_FORCE);
        }
    }

    handleTap(pointer) {
        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        
        const distToPlayer = Phaser.Math.Distance.Between(
            worldPoint.x, worldPoint.y,
            this.player.x, this.player.y
        );
        
        if (distToPlayer < 100) {
            this.placeBlockAtPlayer();
        } else {
            const gridX = Math.floor(worldPoint.x / TILE_SIZE);
            const gridY = Math.floor(worldPoint.y / TILE_SIZE);
            
            const playerGridX = Math.floor(this.player.x / TILE_SIZE);
            const playerGridY = Math.floor(this.player.y / TILE_SIZE);
            
            if (Math.abs(gridX - playerGridX) <= 1 && gridY >= playerGridY) {
                this.placeBlockAt(gridX, gridY);
            }
        }
    }

    placeBlockAtPlayer() {
        const gridX = Math.floor(this.player.x / TILE_SIZE);
        const gridY = Math.floor((this.player.y + 20) / TILE_SIZE);
        
        this.placeBlockAt(gridX, gridY);
    }

    placeBlockAt(gridX, gridY) {
        if (gridY < 0 || gridY > 20) return;
        
        const existingIndex = this.blocks.findIndex(b => b.gridX === gridX && b.gridY === gridY);
        
        if (existingIndex !== -1) {
            this.blocks[existingIndex].sprite.setTexture(this.selectedBlock);
            this.blocks[existingIndex].type = this.selectedBlock;
        } else {
            const worldX = gridX * TILE_SIZE + TILE_SIZE/2;
            const worldY = gridY * TILE_SIZE + TILE_SIZE/2;
            
            const block = this.physics.add.sprite(worldX, worldY, this.selectedBlock);
            block.setImmovable(true);
            block.body.allowGravity = false;
            
            this.blocks.push({
                gridX: gridX,
                gridY: gridY,
                type: this.selectedBlock,
                sprite: block
            });
            
            this.physics.add.collider(this.player, block);
            
            this.tweens.add({
                targets: block,
                scaleX: 1.15,
                scaleY: 1.15,
                duration: 60,
                yoyo: true,
                ease: 'Quad.easeOut'
            });
            
            this.playPlaceSound();
        }
        
        this.saveWorld();
    }

    removeBlockAt(gridX, gridY) {
        const existingIndex = this.blocks.findIndex(b => b.gridX === gridX && b.gridY === gridY);
        
        if (existingIndex !== -1) {
            const block = this.blocks[existingIndex];
            
            this.tweens.add({
                targets: block.sprite,
                alpha: 0,
                scaleX: 0.5,
                scaleY: 0.5,
                duration: 150,
                onComplete: () => {
                    block.sprite.destroy();
                }
            });
            
            this.blocks.splice(existingIndex, 1);
            this.playRemoveSound();
            this.saveWorld();
        }
    }

    update(time, delta) {
        if (!this.player) return;
        
        const isMoving = this.cursors.left.isDown || this.isMovingLeft || this.cursors.right.isDown || this.isMovingRight;
        const isOnGround = this.player.body.touching.down || this.player.body.blocked.down;
        
        if (this.cursors.left.isDown || this.isMovingLeft) {
            this.player.setVelocityX(-PLAYER_SPEED);
            this.player.setFlipX(true);
            if (isOnGround && !this.player.anims.isPlaying) {
                this.player.play('walk');
            }
        } else if (this.cursors.right.isDown || this.isMovingRight) {
            this.player.setVelocityX(PLAYER_SPEED);
            this.player.setFlipX(false);
            if (isOnGround && !this.player.anims.isPlaying) {
                this.player.play('walk');
            }
        } else {
            this.player.setVelocityX(0);
            this.player.stop();
            this.player.setTexture('player');
        }
        
        if (!isOnGround) {
            this.player.stop();
            this.player.setTexture('player');
        }
        
        if ((this.cursors.up.isDown || this.cursors.space?.isDown) && isOnGround) {
            this.player.setVelocityY(JUMP_FORCE);
            this.playJumpSound();
        }
        
        if (this.player.y > 700) {
            this.player.setPosition(100, 450);
            this.player.setVelocity(0, 0);
        }
        
        this.handleLongPress();
    }

    longPressPointer = null;
    longPressTimer = null;
    longPressStarted = false;

    handleLongPress() {
        const pointer = this.input.activePointer;
        
        if (pointer.isDown && !this.longPressStarted && pointer.y < 600) {
            this.longPressStarted = true;
            this.longPressPointer = pointer;
            
            this.longPressTimer = this.time.delayedCall(500, () => {
                if (this.longPressPointer && this.longPressPointer.isDown) {
                    const worldPoint = this.cameras.main.getWorldPoint(
                        this.longPressPointer.x,
                        this.longPressPointer.y
                    );
                    const gridX = Math.floor(worldPoint.x / TILE_SIZE);
                    const gridY = Math.floor(worldPoint.y / TILE_SIZE);
                    this.removeBlockAt(gridX, gridY);
                }
            });
        }
        
        if (!pointer.isDown) {
            this.longPressStarted = false;
            this.longPressPointer = null;
            if (this.longPressTimer) {
                this.longPressTimer.remove();
                this.longPressTimer = null;
            }
        }
    }

    loadWorld() {
        const saved = localStorage.getItem('pixelbuild-world');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                
                this.blocks.forEach(b => b.sprite.destroy());
                this.blocks = [];
                
                if (this.platforms) {
                    this.platforms.clear(true, true);
                }
                
                this.createWorld();
                
                data.blocks.forEach(blockData => {
                    if (blockData.gridX >= 0 && blockData.gridX < 80 && 
                        blockData.gridY >= 0 && blockData.gridY < 20) {
                        
                        const worldX = blockData.gridX * TILE_SIZE + TILE_SIZE/2;
                        const worldY = blockData.gridY * TILE_SIZE + TILE_SIZE/2;
                        
                        const block = this.physics.add.sprite(worldX, worldY, blockData.type);
                        block.setImmovable(true);
                        block.body.allowGravity = false;
                        
                        this.blocks.push({
                            gridX: blockData.gridX,
                            gridY: blockData.gridY,
                            type: blockData.type,
                            sprite: block
                        });
                        
                        this.physics.add.collider(this.player, block);
                    }
                });
                
                this.physics.add.collider(this.player, this.platforms);
            } catch (e) {
                console.log('Could not load saved world');
            }
        }
    }

    saveWorld() {
        const data = {
            blocks: this.blocks.map(b => ({
                gridX: b.gridX,
                gridY: b.gridY,
                type: b.type
            }))
        };
        localStorage.setItem('pixelbuild-world', JSON.stringify(data));
    }

    showMessage(text) {
        const msg = this.add.text(
            240,
            300,
            text,
            {
                fontFamily: '"Press Start 2P", cursive',
                fontSize: '14px',
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 4,
                align: 'center'
            }
        );
        msg.setOrigin(0.5);
        msg.setScrollFactor(0);
        msg.setDepth(200);
        
        this.tweens.add({
            targets: msg,
            y: 250,
            alpha: 0,
            duration: 2500,
            onComplete: () => msg.destroy()
        });
    }

    resetWorld() {
        this.blocks.forEach(b => b.sprite.destroy());
        this.blocks = [];
        
        this.collectibles.forEach(c => c.destroy());
        this.collectibles = [];
        
        if (this.endFlag) {
            this.endFlag.destroy();
            this.endFlag = null;
        }
        
        if (this.levelCompleteOverlay) {
            this.levelCompleteOverlay.overlay.destroy();
            this.levelCompleteOverlay.completeText.destroy();
            this.levelCompleteOverlay.scoreText.destroy();
            this.levelCompleteOverlay.nextBtn.destroy();
            this.levelCompleteOverlay = null;
        }
        
        localStorage.removeItem('pixelbuild-world');
        
        if (this.platforms) {
            this.platforms.clear(true, true);
        }
        
        this.levelComplete = false;
        this.collectedStars = 0;
        this.levelStars = LEVELS[gameState.currentLevel].stars.length;
        
        this.createWorld();
        this.createCollectibles();
        this.createEndFlag();
        
        this.physics.add.collider(this.player, this.platforms);
        
        this.player.setPosition(100, 450);
        this.player.setVelocity(0, 0);
        
        this.updateHUD();
        
        const level = LEVELS[gameState.currentLevel];
        this.showMessage(`${level.name} - New World!`);
    }
}

const config = {
    type: Phaser.AUTO,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 480,
        height: 720
    },
    backgroundColor: '#5BA3D0',
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [GameScene]
};

window.game = null;

function initGame(startScene = false) {
    if (window.game) {
        window.game.destroy(true);
    }
    
    loadProgress();
    
    window.game = new Phaser.Game(config);
    
    if (startScene) {
        window.game.scene.start('GameScene');
    }
}

function loadProgress() {
    const saved = localStorage.getItem('pixelbuild-gamestate');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            gameState = { ...gameState, ...data };
        } catch (e) {
            console.log('Could not load progress');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initGame(false);
    
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('start-screen').classList.remove('hidden');
    }, 1000);
});

document.getElementById('play-btn')?.addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    
    if (!game || !game.scene.isActive('GameScene')) {
        initGame(true);
    } else {
        const scene = game.scene.getScene('GameScene');
        if (scene) {
            scene.resetWorld();
            scene.scene.resume();
        }
    }
});

document.getElementById('continue-btn')?.addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    
    if (!window.game || !window.game.scene.isActive('GameScene')) {
        initGame(true);
    } else {
        const scene = window.game.scene.getScene('GameScene');
        if (scene) {
            scene.scene.resume();
        }
    }
});

document.getElementById('reset-btn')?.addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    
    if (!window.game || !window.game.scene.isActive('GameScene')) {
        initGame(true);
    } else {
        const scene = window.game.scene.getScene('GameScene');
        if (scene) {
            scene.resetWorld();
            scene.scene.resume();
        }
    }
});

document.getElementById('levels-btn')?.addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    
    if (!window.game || !window.game.scene.isActive('GameScene')) {
        initGame(true);
    }
    
    const scene = window.game.scene.getScene('GameScene');
    if (scene) {
        scene.scene.start('GameScene');
        scene.scene.launch();
        scene.scene.setActive(true);
        
        scene.events.on('ready', () => {
            scene.showLevelSelect();
        });
    }
});

window.addEventListener('resize', () => {
    if (window.game) {
        window.game.scale.refresh();
    }
});
