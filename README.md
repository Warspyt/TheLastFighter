# The Last Fighter

**The Last Fighter** is an action-packed 2D fighting game built with JavaScript and the **p5.js** engine. It features intense head-to-head combat mechanics, pixel-art characters, dynamic stage selection, and a robust combat system featuring combos, jump attacks, and devastating ultimates. Step into the arena and fight for victory!

## 🎮 How to Play

### Navigating the Menus
- **Player 1 (W/S) or Player 2 (UP/DOWN)**: Navigate through menu options.
- **ENTER**: Select the highlighted option.
- In **Character Select**: Use `A/D` to navigate Player 1 and `LEFT/RIGHT` to navigate Player 2. Press `F` to select Player 1 and `J` to select Player 2. 

### Combat Controls

#### Player 1
- **Move**: `W`, `A`, `S`, `D`
- **Jump**: `Space`
- **Block**: `G`
- **Attack**: `F`
- **Jump Attack**: `Space` + `F`
- **Combo Finisher**: `F`, `F`, `F`
- **Ultimate**: `G`, `G`, `F`

#### Player 2
- **Move**: `Arrow Keys` (UP, LEFT, DOWN, RIGHT)
- **Jump**: `Shift`
- **Block**: `K`
- **Attack**: `J`
- **Jump Attack**: `Shift` + `J`
- **Combo Finisher**: `J`, `J`, `J`
- **Ultimate**: `J`, `K`, `J`

*Win 2 rounds to achieve ultimate victory!*

## 🚀 How to Run the Game Locally

Since the game loads local image assets, it must be run on a local web server to avoid browser security restrictions. You cannot just double-click the `index.html` file. 

Follow one of these simple methods to play:

### Method 1: Using Python
If you have Python installed on your computer:
1. Open a terminal (or PowerShell/Command Prompt) in the game folder.
2. Run the following command:
   ```bash
   python -m http.server
   ```
3. Open your browser and go to: `http://localhost:8000`

### Method 2: Using Node.js (npx)
If you have Node.js installed:
1. Open a terminal in the game folder.
2. Run the following command:
   ```bash
   npx serve
   ```
3. Open your browser to the URL displayed in the terminal (usually `http://localhost:3000`).

### Method 3: Using VS Code "Live Server"
If you use Visual Studio Code:
1. Install the popular **"Live Server"** extension by Ritwick Dey.
2. Open the game folder in VS Code.
3. Right-click on `index.html` and select **"Open with Live Server"**.

## 👨‍💻 Authors

This game was proudly developed and designed by:
- **Jay Alvarez Baez**
- **Julio Cesar Albadan Sarmiento**
