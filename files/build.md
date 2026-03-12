Visual Identity for PixelBuild & Play

Color Palette:
- Sky Blue (#87CEEB) – background, cheerful and light.
- Grass Green (#32CD32) – nature, growth.
- Stone Gray (#808080) – neutral building blocks.
- Sun Yellow (#FFD700) – highlights and buttons.

Typography:
- Use a pixel/retro font (like Press Start 2P or Minecraftia).
- Keep UI text large and simple for tablet readability.

Iconography:
- App icon: a cube with a smiling face or a stack of colorful blocks.
- Menu buttons: rounded squares with block textures.


Detailed Build Instructions
Here’s a step‑by‑step roadmap to get PixelBuild & Play running:

1. Project Setup
- Install Node.js.
- Create a folder pixelbuild.
- Run:
npm init -y
npm install phaser
- Add index.html and main.js.

2. Basic Phaser Configuration
import Phaser from 'phaser';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#87CEEB',
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);

function preload() {
  this.load.image('grass', 'assets/grass.png');
  this.load.image('stone', 'assets/stone.png');
}

function create() {
  this.blocks = this.add.group();
  this.input.on('pointerdown', (pointer) => {
    const x = Math.floor(pointer.x / 32) * 32;
    const y = Math.floor(pointer.y / 32) * 32;
    this.blocks.add(this.add.image(x, y, 'grass').setOrigin(0));
  });
}

function update() {}


3. Grid System
- Divide the canvas into 32×32 pixel tiles.
- Snap block placement to the grid.
- Add multiple block types (grass, stone, wood).

4. Touch Controls
- Tap → place block.
- Long press → remove block.
- Add a simple toolbar at the bottom for block selection.

5. Save & Load
- Use localStorage:
localStorage.setItem('world', JSON.stringify(blockData));
- Load saved data on startup.

6. Deployment
- Push code to GitHub.
- Connect repo to Netlify for hosting.
- Wrap hosted game into APK using Median.co.
- Sideload APK onto tablet.

📈 Expansion Ideas
Once the basics work:
- Add character movement (a little avatar).
- Introduce sound effects (block placement “pop”).
- Create themes (forest, desert, ocean).
- Add a reset world button for fresh play.
