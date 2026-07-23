let player1;
let player2;
let groundY = 150;
let roundTime = 99;
let roundTimer = 0;
let roundNumber = 1;
let roundStartTimer = 0;
let gameState = "title"; // "title", "instructions", "credits", "charSelect", "menu", "prebattle", "roundstart", "fight", "roundover", "gameover"
let titleSelection = 0;
let winner = null;
let hud; // Búfer 2D para interfaz
let menuBg;
let dojoBg;
let stages = [];
let characters = [];
let menuSelectionIndex = 0;
let selectedStageIndex = 0;
let p1CharIndex = 0;
let p2CharIndex = 0;
let p1Ready = false;
let p2Ready = false;

function preload() {
  menuBg = loadImage('assets/menu-bg.webp');
  dojoBg = loadImage('assets/dojo.jpg');
  stages = [
    {
      name: "Cyberpunk City",
      bg: loadImage('assets/city_bg.png'),
      floor: loadImage('assets/city_floor.png')
    },
    {
      name: "Golden Bridge",
      bg: loadImage('assets/bridge_bg.png'),
      floor: loadImage('assets/bridge_floor.png')
    },
    {
      name: "Desert Ruins",
      bg: loadImage('assets/desert_bg.png'),
      floor: loadImage('assets/desert_floor.png')
    },
    {
      name: "Urban Street",
      bg: loadImage('assets/street_bg.png'),
      floor: loadImage('assets/street_floor.png')
    }
  ];

  characters = [
    {
      name: "CAPTAIN COMMANDO",
      img: loadImage('assets/Captain_full.png'),
      cols: 8,
      rows: 6,
      scale: 1.0,
      animations: { 
        idle: [0, 1, 2, 3], 
        walk: [8, 9, 10, 11, 12, 13], 
        attack: [24, 25, 26], 
        jump: [30],
        block: [16],
        jumpAttack: [33],
        comboFinisher: [40, 41, 42],
        strongAttack: [27, 28]
      },
      ultimateName: "CAPTAIN STORM",
      ultimateCombo: ["B", "B", "A"]
    },
    {
      name: "ONSLAUGHT",
      img: loadImage('assets/Onslaught_full.png'),
      cols: 8,
      rows: 21,
      scale: 1.6,
      animations: { 
        idle: [0, 1, 2, 3], 
        walk: [8, 9, 10, 11, 12, 13], 
        attack: [53], 
        jump: [48],
        block: [16],
        jumpAttack: [49],
        comboFinisher: [60, 61, 62],
        strongAttack: [54, 55]
      },
      ultimateName: "MAGNETIC SHOCKWAVE",
      ultimateCombo: ["A", "B", "A"]
    },
    {
      name: "CYBER WOO",
      img: loadImage('assets/cyber_woo_contact.png'),
      cols: 10,
      rows: 10,
      scale: 1.3,
      flipDefault: true,
      animations: { 
        idle: [0, 1, 2, 3, 4, 5, 6, 7], 
        walk: [10, 11, 12, 13, 14, 15, 16], 
        attack: [77, 78], 
        jump: [34],
        block: [20],
        jumpAttack: [35],
        comboFinisher: [85, 86, 87],
        strongAttack: [80, 81]
      },
      ultimateName: "PLASMA CANNON",
      ultimateCombo: ["B", "A", "A"]
    },
    {
      name: "KYO KUSANAGI",
      img: loadImage('assets/kyo_contact.png'),
      cols: 10,
      rows: 10,
      scale: 1.1,
      flipDefault: true,
      animations: { 
        idle: [0, 1, 2, 3, 4, 5, 6, 7], 
        walk: [10, 11, 12, 13, 14, 15, 16], 
        attack: [42, 43, 44, 45], 
        jump: [22, 23, 24],
        block: [11],
        jumpAttack: [33, 34],
        comboFinisher: [92, 93, 94],
        strongAttack: [82, 83, 84, 85]
      },
      ultimateName: "OROCHI NAGI",
      ultimateCombo: ["B", "B", "A"]
    }
  ];
}

function setup() {
  createCanvas(1000, 560, WEBGL);

  hud = createGraphics(1000, 560);

  // Teclas Jugador 1: WASD (Movimiento), Espacio (Saltar), F (Atacar), G (Bloquear)
  let controlsP1 = {
    up: 87,     // W
    down: 83,   // S
    left: 65,   // A
    right: 68,  // D
    jump: 32,   // Espacio
    attack: 70, // F
    block: 71   // G
  };

  // Teclas Jugador 2: Flechas (Movimiento), Shift (Saltar), J (Atacar), K (Bloquear)
  let controlsP2 = {
    up: UP_ARROW,
    down: DOWN_ARROW,
    left: LEFT_ARROW,
    right: RIGHT_ARROW,
    jump: 16,   // Shift
    attack: 74, // J
    block: 75   // K
  };

  // Instanciar luchadores con (x, y, z)
  player1 = new Fighter(-150, groundY, 0, color(230, 80, 80), controlsP1);
  player2 = new Fighter(150, groundY, 0, color(80, 150, 230), controlsP2);
}

function draw() {
  background(20, 20, 35);

  // Separar lógica por estado
  if (gameState === "charSelect") {
    // Fondo y reseteo de cámara 3D para que no interfiera
    camera(0, 0, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    drawCharSelect();
  } else if (gameState === "menu") {
    let panX = sin(frameCount * 0.005) * 600; // Oscila de -600 a +600
    // La cámara mira hacia el frente directo (panX, -150, 0)
    camera(panX, -150, 600, panX, -150, 0, 0, 1, 0);

    let previewIndex = menuSelectionIndex === 4 ? floor(frameCount / 60) % 4 : menuSelectionIndex;
    drawBackground(previewIndex);

    hud.clear();
    drawMenu();
  } else if (gameState === "prebattle") {
    camera(0, 0, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    drawPreBattle();
  } else if (gameState === "roundstart") {
    // Escena de cámara de pelea (paneo al centro)
    let midX = (player1.x + player2.x) / 2;
    let midZ = (player1.z + player2.z) / 2;
    let d = dist(player1.x, player1.z, player2.x, player2.z);
    let camHeight = -30 - (d * 0.05);
    let camDistance = 420 + (d * 0.7);
    camera(midX, camHeight, midZ + camDistance, midX, -30, midZ, 0, 1, 0);
    
    drawBackground(selectedStageIndex);
    if (player1.z < player2.z) {
      player1.show(player2);
      player2.show(player1);
    } else {
      player2.show(player1);
      player1.show(player2);
    }
    
    hud.clear();
    drawHUD();
    drawRoundStart();
  } else if (gameState === "gameover") {
    camera(0, 0, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    drawGameOver();
  } else if (gameState === "fight" || gameState === "roundover") {
    // --- Lógica y Renderizado de Pelea ---
    if (gameState === "fight") {
      handleInput();
      updateTimer();

      // Comprobar Vida / Muerte
      if (player1.health <= 0 || player2.health <= 0) {
        gameState = "roundover";
        if (player1.health <= 0 && player2.health <= 0) {
          winner = "DRAW";
        } else if (player1.health <= 0) {
          winner = player2;
          player2.wins++;
        } else {
          winner = player1;
          player1.wins++;
        }
      }
    }

    player1.update();
    player2.update();

    updateCamera();
    drawBackground(selectedStageIndex); // Dibuja el escenario seleccionado

    if (player1.z < player2.z) {
      player1.show(player2);
      player2.show(player1);
    } else {
      player2.show(player1);
      player1.show(player2);
    }

    // LIMPIAR Z-BUFFER PARA EL HUD
    // Esto garantiza que la interfaz jamás sea tapada por objetos 3D transparentes
    if (drawingContext) {
      drawingContext.clear(drawingContext.DEPTH_BUFFER_BIT);
    }

    hud.clear();
    drawHUD();

    if (gameState !== "fight") {
      drawRoundOver();
    }
  }

  // Si estamos en pantallas iniciales puramente 2D
  if (gameState === "title" || gameState === "instructions" || gameState === "credits") {
    camera(0, 0, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    if (gameState === "title") drawTitleScreen();
    else if (gameState === "instructions") drawInstructions();
    else if (gameState === "credits") drawCredits();
  }

  // Renderizar HUD estático ignorando la cámara 3D
  push();
  resetMatrix();
  camera(0, 0, (height / 2.0) / tan(PI * 30.0 / 180.0), 0, 0, 0, 0, 1, 0); // Cámara por defecto para 2D
  noLights();
  imageMode(CENTER);
  image(hud, 0, 0);
  pop();
}

function updateCamera() {
  // Punto medio entre los dos jugadores
  let midX = (player1.x + player2.x) / 2;
  let midZ = (player1.z + player2.z) / 2;

  // Distancia entre jugadores
  let d = dist(player1.x, player1.z, player2.x, player2.z);

  // Cámara más baja y apuntando más arriba para que el suelo quede en la parte inferior
  let camHeight = -30 - (d * 0.05);
  let camDistance = 420 + (d * 0.7);

  camera(
    midX, camHeight, midZ + camDistance, // Ojo (Posición de la cámara)
    midX, -30, midZ,                     // Centro (Apunta más arriba, hacia el horizonte)
    0, 1, 0                              // Eje Arriba
  );
}

function drawBackground(stageIdx) {
  if (stageIdx === undefined) stageIdx = selectedStageIndex;
  let stage = stages[stageIdx];

  if (stage && stage.bg) {
    textureMode(NORMAL);
    texture(stage.bg);
    push();
    translate(0, -200, -800);
    // Hacer la imagen masiva para que la cámara nunca llegue a sus bordes
    plane(5000, 2500);
    pop();
  }

  if (stage && stage.floor) {
    texture(stage.floor);
    push();
    translate(0, groundY, 0);
    rotateX(PI / 2);
    // Suelo infinito
    plane(5000, 5000);
    pop();
  }
}

function getComboString(charData, isP1) {
  let combo = charData.ultimateCombo || ["B", "B", "A"];
  let blockKey = isP1 ? "G" : "K";
  let attackKey = isP1 ? "F" : "J";
  return combo.map(k => k === "B" ? blockKey : attackKey).join(", ");
}

function drawPreBattle() {
  hud.push();
  hud.imageMode(CORNER);
  hud.image(stages[selectedStageIndex].bg, 0, 0, width, height);
  hud.fill(10, 10, 20, 180);
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();
  
  hud.rectMode(CORNER);

  hud.textAlign(CENTER, CENTER);
  hud.stroke(0);
  hud.strokeWeight(5);
  hud.fill(255, 215, 0);
  hud.textSize(48);
  hud.text("ADVANCED CONTROLS", width / 2, 60);

  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(24);
  hud.fill(255);
  hud.text("Learn your moves before the fight!", width / 2, 110);

  // Jugador 1
  let p1Char = characters[p1CharIndex];
  hud.push();
  hud.translate(width / 4, height / 2 + 20);
  hud.fill(20, 20, 40);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(3);
  hud.rect(-180, -120, 360, 280, 10);

  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.textSize(28);
  hud.text("PLAYER 1", 0, -80);
  
  hud.fill(255);
  hud.noStroke();
  hud.textSize(20);
  hud.fill(200);
  hud.text("Basic Jump Attack", 0, -40);
  hud.fill(255);
  hud.textSize(22);
  hud.text("Space + F", 0, -15);
  
  hud.textSize(20);
  hud.fill(200);
  hud.text("Combo Finisher", 0, 25);
  hud.fill(255);
  hud.textSize(22);
  hud.text("F, F, F", 0, 50);
  
  hud.textSize(20);
  hud.fill(255, 50, 50);
  hud.text("Ultimate", 0, 90);
  hud.fill(200);
  hud.textSize(22);
  hud.text(getComboString(p1Char, true), 0, 115);
  
  hud.fill(255, 100, 100);
  let p1UltimateName = p1Char.ultimateName || "ULTIMATE SMASH";
  hud.text(p1UltimateName, 0, 140);
  hud.pop();

  // Jugador 2
  let p2Char = characters[p2CharIndex];
  hud.push();
  hud.translate(3 * width / 4, height / 2 + 20);
  hud.fill(20, 20, 40);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(3);
  hud.rect(-180, -120, 360, 280, 10);

  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.textSize(28);
  hud.text("PLAYER 2", 0, -80);

  hud.fill(255);
  hud.noStroke();
  hud.textSize(20);
  hud.fill(200);
  hud.text("Basic Jump Attack", 0, -40);
  hud.fill(255);
  hud.textSize(22);
  hud.text("Shift + J", 0, -15);
  
  hud.textSize(20);
  hud.fill(200);
  hud.text("Combo Finisher", 0, 25);
  hud.fill(255);
  hud.textSize(22);
  hud.text("J, J, J", 0, 50);
  
  hud.textSize(20);
  hud.fill(255, 50, 50);
  hud.text("Ultimate", 0, 90);
  hud.fill(200);
  hud.textSize(22);
  hud.text(getComboString(p2Char, false), 0, 115);
  
  hud.fill(255, 100, 100);
  let p2UltimateName = p2Char.ultimateName || "ULTIMATE SMASH";
  hud.text(p2UltimateName, 0, 140);
  hud.pop();

  hud.fill(255);
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(24);
  hud.text("Press ENTER to Fight!", width / 2, height - 50);
}

function drawMenu() {
  // Oscurecer ligeramente para resaltar la interfaz
  hud.fill(0, 0, 0, 100);
  hud.noStroke();
  hud.rect(0, 0, width, height);

  hud.textAlign(CENTER, CENTER);
  hud.fill(255, 215, 0); // Dorado
  hud.stroke(0);
  hud.strokeWeight(4);
  hud.textSize(48);
  hud.text("SELECT STAGE", width / 2, 60);

  let options = [];
  for (let i = 0; i < stages.length; i++) {
    options.push(stages[i].name);
  }
  options.push("RANDOM");

  // Nombre del escenario seleccionado
  hud.fill(255);
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(36);
  // Pequeño recuadro translúcido detrás del texto
  hud.fill(0, 0, 0, 150);
  hud.rect(width / 2 - 200, 110, 400, 60, 10);
  hud.fill(0, 255, 255);
  hud.text(options[menuSelectionIndex], width / 2, 140);

  // Flechas intermitentes al lado del nombre
  if (frameCount % 60 < 30) {
    hud.text("<", width / 2 - 170, 140);
    hud.text(">", width / 2 + 170, 140);
  }

  // --- Galería de Escenarios (Tarjetas) ---
  let totalOptions = options.length;
  let thumbW = 160;
  let thumbH = 100;
  let gap = 20;
  let totalWidth = (thumbW * totalOptions) + (gap * (totalOptions - 1));
  let startX = (width - totalWidth) / 2;
  let thumbY = height - 200;

  for (let i = 0; i < totalOptions; i++) {
    let tx = startX + i * (thumbW + gap);

    let isSelected = (i === menuSelectionIndex);
    let drawY = isSelected ? thumbY - 10 : thumbY;

    hud.strokeWeight(isSelected ? 6 : 2);
    hud.stroke(isSelected ? color(255, 215, 0) : color(100));
    hud.fill(20);
    hud.rect(tx, drawY, thumbW, thumbH, 8);

    if (i === totalOptions - 1) { // RANDOM
      hud.noStroke();
      hud.fill(255, 255, 0);
      hud.textSize(60);
      hud.textAlign(CENTER, CENTER);
      hud.text("?", tx + thumbW / 2, drawY + thumbH / 2);
    } else {
      let stage = stages[i];
      if (stage && stage.bg) {
        // Recortar la imagen del fondo para la miniatura
        hud.image(stage.bg, tx + 4, drawY + 4, thumbW - 8, thumbH - 8,
          stage.bg.width / 4, stage.bg.height / 4, stage.bg.width / 2, stage.bg.height / 2);
      }
    }
  }

  hud.stroke(0);
  hud.strokeWeight(3);
  hud.fill(255);
  hud.textSize(20);
  hud.textAlign(CENTER, CENTER);
  hud.text("A/D or LEFT/RIGHT to navigate  -  ENTER to select", width / 2, height - 30);
}

function drawPreview(charData, isFacingLeft) {
  if (charData === "RANDOM") {
    hud.push();
    hud.textAlign(CENTER, CENTER);
    hud.fill(255, 255, 0);
    hud.stroke(0);
    hud.strokeWeight(5);
    hud.textSize(160);
    hud.text("?", 0, 15);
    hud.pop();
    return;
  }

  let img = charData.img;
  if (!img) return;

  let cols = charData.cols || 8;
  let rows = charData.rows || 1;
  let anims = charData.animations || { idle: [0] };

  let frameW = img.width / cols;
  let frameH = img.height / rows;

  let activeAnim = anims.idle;
  let animSpeed = 5;
  let frameIndex = activeAnim[floor(frameCount / animSpeed) % activeAnim.length];

  let col = frameIndex % cols;
  let row = floor(frameIndex / cols);

  let sx = col * frameW;
  let sy = row * frameH;

  let cScale = charData.scale || 1.0;
  let drawH = 180 * cScale;

  // Limitar el tamaño máximo en la previsualización para personajes colosales como Onslaught
  if (drawH > 220) {
    drawH = 220;
  }

  let drawW = drawH * (frameW / frameH);

  let flip = isFacingLeft;
  if (charData.flipDefault) flip = !flip;

  hud.push();
  if (flip) {
    hud.scale(-1, 1);
  }
  hud.image(img, -drawW / 2, -drawH / 2 - 20, drawW, drawH, sx, sy, frameW, frameH);
  hud.pop();
}

function drawCharSelect() {
  hud.push();
  hud.imageMode(CORNER);
  hud.image(dojoBg, 0, 0, width, height);
  hud.fill(15, 15, 20, 180);
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();
  
  hud.rectMode(CORNER);
  
  // Título
  hud.textAlign(CENTER, TOP);
  hud.stroke(0);
  hud.strokeWeight(5);
  hud.fill(0, 255, 255);
  hud.textSize(48);
  hud.text("SELECT CHARACTER", width / 2, 20);

  let options = [];
  for (let i = 0; i < characters.length; i++) {
    options.push(characters[i].name);
  }
  options.push("RANDOM");

  // Contenedor Jugador 1
  hud.push();
  hud.translate(width / 4, height / 2); // Movido hacia arriba
  hud.fill(20, 20, 40);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(4);
  hud.rect(-150, -170, 300, 340, 10); // Más alto (340px)

  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.textSize(24);
  hud.text("PLAYER 1", 0, -140);

  // Flechas intermitentes
  if (frameCount % 60 < 30 && !p1Ready) {
    hud.fill(0, 255, 255);
    hud.textSize(40);
    hud.text("<", -120, -10);
    hud.text(">", 120, -10);
  }

  // Nombre del personaje seleccionado
  hud.textAlign(CENTER, CENTER);
  hud.fill(255, 255, 0);
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(28);
  hud.text(options[p1CharIndex], 0, 120);

  // Previsualización animada
  let char1 = (p1CharIndex === characters.length) ? "RANDOM" : characters[p1CharIndex];
  drawPreview(char1, false);

  if (p1Ready) {
    hud.noStroke();
    hud.fill(0, 255, 0);
    hud.textSize(32);
    // Un leve recuadro para que el texto resalte sobre el personaje
    hud.rectMode(CENTER);
    hud.rect(0, 0, 160, 50, 5);
    hud.fill(0);
    hud.noStroke();
    hud.textAlign(CENTER, CENTER);
    hud.text("READY!", 0, 0);
    hud.rectMode(CORNER);
  } else {
    // Indicador parpadeante de cómo confirmar
    if (frameCount % 60 < 45) {
      hud.fill(180, 255, 180);
      hud.stroke(0);
      hud.strokeWeight(2);
      hud.textSize(16);
      hud.text("PRESS 'F' TO SELECT", 0, 150);
    }
  }
  hud.pop();

  // Contenedor Jugador 2
  hud.push();
  hud.translate(3 * width / 4, height / 2); // Movido hacia arriba
  hud.fill(20, 20, 40);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(4);
  hud.rect(-150, -170, 300, 340, 10); // Más alto (340px)

  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.textSize(24);
  hud.text("PLAYER 2", 0, -140);

  // Flechas intermitentes
  if (frameCount % 60 < 30 && !p2Ready) {
    hud.fill(255, 0, 255);
    hud.textSize(40);
    hud.text("<", -120, -10);
    hud.text(">", 120, -10);
  }

  // Nombre del personaje seleccionado
  hud.textAlign(CENTER, CENTER);
  hud.fill(255, 255, 0);
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(28);
  hud.text(options[p2CharIndex], 0, 120);

  // Previsualización animada
  let char2 = (p2CharIndex === characters.length) ? "RANDOM" : characters[p2CharIndex];
  drawPreview(char2, true);

  if (p2Ready) {
    hud.noStroke();
    hud.fill(0, 255, 0);
    hud.textSize(32);
    hud.rectMode(CENTER);
    hud.rect(0, 0, 160, 50, 5);
    hud.fill(0);
    hud.noStroke();
    hud.textAlign(CENTER, CENTER);
    hud.text("READY!", 0, 0);
    hud.rectMode(CORNER);
  } else {
    // Indicador parpadeante de cómo confirmar
    if (frameCount % 60 < 45) {
      hud.fill(255, 180, 255);
      hud.stroke(0);
      hud.strokeWeight(2);
      hud.textSize(16);
      hud.text("PRESS 'J' TO SELECT", 0, 150);
    }
  }
  hud.pop();

  // --- Galería de Retratos (Thumbnails) ---
  let totalOptions = options.length;
  let thumbSize = 60;
  let gap = 15;
  let totalWidth = (thumbSize * totalOptions) + (gap * (totalOptions - 1));
  let startX = (width - totalWidth) / 2;
  let thumbY = height - 90; // Bajado mucho más, casi tocando el texto inferior

  for (let i = 0; i < totalOptions; i++) {
    let tx = startX + i * (thumbSize + gap);

    // Dibujar borde según quién lo selecciona
    hud.strokeWeight(4);
    if (i === p1CharIndex && i === p2CharIndex) {
      // Ambos seleccionan: mitad cyan, mitad magenta
      hud.stroke(0, 255, 255);
      hud.rect(tx, thumbY, thumbSize / 2, thumbSize, 5, 0, 0, 5);
      hud.stroke(255, 0, 255);
      hud.rect(tx + thumbSize / 2, thumbY, thumbSize / 2, thumbSize, 0, 5, 5, 0);
      hud.fill(30);
      hud.noStroke();
      hud.rect(tx + 2, thumbY + 2, thumbSize - 4, thumbSize - 4, 3);
    } else if (i === p1CharIndex) {
      hud.stroke(0, 255, 255);
      hud.fill(30);
      hud.rect(tx, thumbY, thumbSize, thumbSize, 5);
    } else if (i === p2CharIndex) {
      hud.stroke(255, 0, 255);
      hud.fill(30);
      hud.rect(tx, thumbY, thumbSize, thumbSize, 5);
    } else {
      hud.stroke(50);
      hud.fill(30);
      hud.rect(tx, thumbY, thumbSize, thumbSize, 5);
    }

    // Dibujar contenido (rostro o ?)
    if (i === totalOptions - 1) { // RANDOM
      hud.noStroke();
      hud.fill(255, 255, 0);
      hud.textSize(40);
      hud.textAlign(CENTER, CENTER);
      hud.text("?", tx + thumbSize / 2, thumbY + thumbSize / 2);
    } else {
      let char = characters[i];
      if (char.img) {
        let cols = char.cols || 8;
        let rows = char.rows || 1;
        let fw = char.img.width / cols;
        let fh = char.img.height / rows;
        // Dibujamos el primer fotograma de su idle para el retrato
        let idleFrame = char.animations.idle[0];
        let sx = (idleFrame % cols) * fw;
        let sy = floor(idleFrame / cols) * fh;

        hud.image(char.img, tx + 5, thumbY + 5, thumbSize - 10, thumbSize - 10,
          sx + fw * 0.15, sy + fh * 0.1, fw * 0.7, fh * 0.7); // Recorte ajustado
      }
    }
  }
}

function handleInput() {
  // --- Jugador 1 ---
  let p1DirX = 0;
  let p1DirZ = 0;
  if (keyIsDown(player1.controls.left)) p1DirX = -1;
  if (keyIsDown(player1.controls.right)) p1DirX = 1;
  if (keyIsDown(player1.controls.up)) p1DirZ = -1;
  if (keyIsDown(player1.controls.down)) p1DirZ = 1;

  player1.move(p1DirX, p1DirZ);
  player1.block(keyIsDown(player1.controls.block));

  // --- Jugador 2 ---
  let p2DirX = 0;
  let p2DirZ = 0;
  if (keyIsDown(player2.controls.left)) p2DirX = -1;
  if (keyIsDown(player2.controls.right)) p2DirX = 1;
  if (keyIsDown(player2.controls.up)) p2DirZ = -1;
  if (keyIsDown(player2.controls.down)) p2DirZ = 1;

  player2.move(p2DirX, p2DirZ);
  player2.block(keyIsDown(player2.controls.block));
}

function keyPressed() {
  let totalOptions = characters.length + 1; // +1 por la opción Random
  
  if (gameState === "title") {
    if (keyCode === 87 || keyCode === UP_ARROW) {
      titleSelection--;
      if (titleSelection < 0) titleSelection = 2;
    }
    if (keyCode === 83 || keyCode === DOWN_ARROW) {
      titleSelection++;
      if (titleSelection > 2) titleSelection = 0;
    }
    if (keyCode === ENTER) {
      if (titleSelection === 0) gameState = "charSelect";
      else if (titleSelection === 1) gameState = "instructions";
      else if (titleSelection === 2) gameState = "credits";
    }
  } else if (gameState === "instructions" || gameState === "credits") {
    if (keyCode === ENTER || keyCode === ESCAPE) {
      gameState = "title";
    }
  } else if (gameState === "charSelect") {
    if (!p1Ready) {
      if (keyCode === 87 || keyCode === 65) { p1CharIndex = (p1CharIndex - 1 + totalOptions) % totalOptions; }
      if (keyCode === 83 || keyCode === 68) { p1CharIndex = (p1CharIndex + 1) % totalOptions; }
      if (keyCode === 70) {
        p1Ready = true;
        if (p1CharIndex === characters.length) p1CharIndex = floor(random(characters.length));
      }
    }
    if (!p2Ready) {
      if (keyCode === UP_ARROW || keyCode === LEFT_ARROW) { p2CharIndex = (p2CharIndex - 1 + totalOptions) % totalOptions; }
      if (keyCode === DOWN_ARROW || keyCode === RIGHT_ARROW) { p2CharIndex = (p2CharIndex + 1) % totalOptions; }
      if (keyCode === 74) {
        p2Ready = true;
        if (p2CharIndex === characters.length) p2CharIndex = floor(random(characters.length));
      }
    }

    // Si ambos están listos, pasamos a seleccionar escenario
    if (p1Ready && p2Ready) {
      // Asignar los personajes
      player1.setCharacter(characters[p1CharIndex]);
      player2.setCharacter(characters[p2CharIndex]);

      gameState = "menu"; // Ir a etapa de escenario
    }
  } else if (gameState === "menu") {
    // Navegación de menú
    if (keyCode === 65 || keyCode === LEFT_ARROW) {
      menuSelectionIndex--;
      if (menuSelectionIndex < 0) menuSelectionIndex = 4;
    }
    if (keyCode === 68 || keyCode === RIGHT_ARROW) {
      menuSelectionIndex++;
      if (menuSelectionIndex > 4) menuSelectionIndex = 0;
    }

    // Selección
    if (keyCode === ENTER) {
      if (menuSelectionIndex === 4) { // Random
        selectedStageIndex = floor(random(0, 4));
      } else {
        selectedStageIndex = menuSelectionIndex;
      }

      gameState = "prebattle"; // Mostrar controles antes de pelear
    }
  } else if (gameState === "prebattle") {
    if (keyCode === ENTER) {
      // Setup the Match
      player1.wins = 0;
      player2.wins = 0;
      roundNumber = 1;
      
      // Prepare Round 1
      player1.reset(-150, groundY, 0);
      player2.reset(150, groundY, 0);
      gameState = "roundstart";
      roundStartTimer = millis();
    }
  } else if (gameState === "roundstart") {
    // Wait in this state
  } else if (gameState === "roundover") {
    if (keyIsDown(ENTER)) {
      if (player1.wins >= 2 || player2.wins >= 2) {
        gameState = "gameover";
      } else {
        // ROUND OVER - Siguiente ronda
        roundNumber++;
        player1.reset(-150, groundY, 0);
        player2.reset(150, groundY, 0);
        gameState = "roundstart";
        roundStartTimer = millis();
      }
    }
  } else if (gameState === "gameover") {
    if (keyIsDown(ENTER)) {
      player1.wins = 0;
      player2.wins = 0;
      gameState = "title";
    }
  } else if (gameState === "fight") {
    // Saltos
    if (keyCode === player1.controls.jump) player1.jump();
    if (keyCode === player2.controls.jump) player2.jump();

    // Ataques
    if (keyCode === player1.controls.attack) player1.attack(player2);
    if (keyCode === player2.controls.attack) player2.attack(player1);
  }
}

function updateTimer() {
  if (frameCount % 60 === 0 && roundTime > 0) {
    roundTime--;
  }
  if (roundTime === 0) {
    gameState = "roundover";
    determineWinnerByHealth();
  }
}

function drawHUD() {
  let barWidth = 350;
  let barHeight = 24;

  // --- Pantalla / Marco para Jugador 1 ---
  hud.push();
  // Borde estilo pantalla sci-fi
  hud.stroke(0, 255, 255, 180); // Borde cyan brillante
  hud.strokeWeight(2);
  hud.fill(20, 20, 30, 180); // Fondo oscuro translúcido
  hud.rect(40, 20, barWidth + 20, barHeight + 40, 8); // Contenedor pantalla

  // Barras de vida J1
  let p1Name = player1.character ? player1.character.name : "PLAYER 1";
  hud.fill(255, 0, 0);
  hud.rect(50, 50, 350, 20); // Ancho aumentado a 350 para llenar la caja
  hud.fill(0, 255, 0);
  hud.rect(50, 50, 350 * (player1.health / player1.maxHealth), 20);

  // Textos J1
  hud.stroke(0, 255, 255);
  hud.strokeWeight(2);
  hud.fill(255);
  hud.textSize(20);
  hud.textAlign(LEFT, TOP);
  hud.text(p1Name + " (Wins: " + player1.wins + ")", 50, 25);
  hud.pop();

  // --- Pantalla / Marco para Jugador 2 ---
  hud.push();
  let p2BoxX = width - 410; // Ajustado para mantener simetría
  hud.stroke(255, 0, 255, 180); // Borde magenta brillante
  hud.strokeWeight(2);
  hud.fill(20, 20, 30, 180);
  hud.rect(p2BoxX, 20, barWidth + 20, barHeight + 40, 8); // Contenedor pantalla

  // Barras de vida J2
  let p2Name = player2.character ? player2.character.name : "PLAYER 2";
  hud.fill(255, 0, 0);
  hud.rect(width - 400, 50, 350, 20); // Ancho de barra ajustado a 350
  hud.fill(0, 255, 0);
  let p2HealthWidth = 350 * (player2.health / player2.maxHealth);
  hud.rect(width - 400 + (350 - p2HealthWidth), 50, p2HealthWidth, 20);

  // Textos J2
  hud.stroke(255, 0, 255);
  hud.strokeWeight(2);
  hud.fill(255);
  hud.textAlign(RIGHT, TOP);
  hud.textSize(20);
  hud.text("(Wins: " + player2.wins + ") " + p2Name, width - 50, 25);
  hud.pop();
  
  // Instrucciones de controles en la parte inferior
  hud.textSize(16);
  hud.textAlign(LEFT, BOTTOM);
  
  hud.fill(20, 20, 40, 180);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(2);
  hud.rectMode(CORNER);
  hud.rect(10, height - 35, 370, 25, 5);
  
  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.text("(W/S/A/D: Move | Space: Jump | F: Attack)", 20, height - 15);

  hud.textAlign(RIGHT, BOTTOM);
  
  hud.fill(20, 20, 40, 180);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(2);
  hud.rectMode(CORNER);
  hud.rect(width - 380, height - 35, 370, 25, 5);
  
  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.text("(Arrows: Move | Shift: Jump | J: Attack)", width - 20, height - 15);

  // --- Cronómetro (Contorno de Reloj) ---
  hud.push();
  hud.translate(width / 2, 50);

  hud.noStroke();
  hud.fill(15, 15, 25, 240); // Cristal oscuro
  hud.circle(0, 0, 70);

  let timeRatio = roundTime / 99.0;
  hud.stroke(255, 215, 0, 220); // Dorado brillante
  hud.strokeWeight(4);
  hud.noFill();
  // El arco decrece a medida que el tiempo se agota
  hud.arc(0, 0, 70, 70, -PI / 2, -PI / 2 + (TWO_PI * timeRatio));

  // Aro interior sutil
  hud.stroke(255, 255, 255, 80);
  hud.strokeWeight(2);
  hud.circle(0, 0, 56);

  // Texto del tiempo
  hud.noStroke();
  hud.fill(255);
  if (roundTime <= 10) {
    hud.fill(255, 50, 50); // Parpadeo rojo si queda poco tiempo
  }
  hud.textAlign(CENTER, CENTER);
  hud.textSize(32);
  // Pequeño ajuste para centrar verticalmente el texto en p5
  hud.text(roundTime, 0, 2);
  hud.pop();
}

function checkRoundOver() {
  if (player1.health <= 0 && player2.health <= 0) {
    winner = "DRAW";
    gameState = "roundover";
  } else if (player1.health <= 0) {
    player2.wins++;
    winner = player2;
    gameState = "roundover";
  } else if (player2.health <= 0) {
    player1.wins++;
    winner = player1;
    gameState = "roundover";
  }
}

function determineWinnerByHealth() {
  if (player1.health > player2.health) {
    player1.wins++;
    winner = player1;
  } else if (player2.health > player1.health) {
    player2.wins++;
    winner = player2;
  } else {
    winner = "DRAW";
  }
}

function drawRoundOver() {
  hud.background(0, 0, 0, 150);
  
  hud.textAlign(CENTER, CENTER);
  hud.stroke(0);
  hud.strokeWeight(5);
  hud.fill(255, 255, 0);
  hud.textSize(54);
  
  let matchOver = (player1.wins >= 2 || player2.wins >= 2);

  if (winner === "DRAW") {
    hud.text("DOUBLE K.O. - DRAW!", width / 2, height / 2 - 30);
  } else if (winner) {
    hud.textSize(36);
    hud.text("ROUND " + roundNumber + " OVER", width / 2, height / 2 - 60);
    hud.textSize(54);
    hud.text(winner.character.name + " WINS!", width / 2, height / 2 - 10);
  } else {
    hud.text("TIME OVER!", width / 2, height / 2 - 30);
  }

  hud.stroke(0);
  hud.strokeWeight(3);
  hud.textSize(24);
  hud.fill(255);
  if (matchOver) {
    hud.text("Press ENTER for Victory Screen", width / 2, height / 2 + 50);
  } else {
    hud.text("Press ENTER for next round", width / 2, height / 2 + 50);
  }
}

function drawRoundStart() {
  hud.push();
  hud.textAlign(CENTER, CENTER);
  
  let elapsed = millis() - roundStartTimer;
  if (elapsed < 1500) {
    // Mostrar "ROUND X"
    hud.background(0, 0, 0, 150);
    hud.fill(255, 215, 0);
    hud.stroke(0);
    hud.strokeWeight(6);
    hud.textSize(80);
    hud.text("ROUND " + roundNumber, width/2, height/2 - 20);
    
    hud.noStroke();
    hud.fill(255);
    hud.textSize(30);
    hud.text("GET READY!", width/2, height/2 + 50);
  } else if (elapsed < 2500) {
    // Mostrar "FIGHT!"
    hud.fill(255, 0, 0);
    hud.stroke(0);
    hud.strokeWeight(8);
    hud.textSize(100);
    hud.text("FIGHT!", width/2, height/2);
  } else {
    // Empezar a pelear automáticamente
    gameState = "fight";
    roundTime = 99;
    roundTimer = millis();
  }
  hud.pop();
}

function drawGameOver() {
  hud.push();
  hud.imageMode(CORNER);
  hud.image(stages[selectedStageIndex].bg, 0, 0, width, height);
  hud.fill(10, 10, 20, 120);
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();
  
  hud.rectMode(CORNER);
  
  hud.textAlign(CENTER, CENTER);
  hud.stroke(0);
  hud.strokeWeight(6);
  hud.fill(255, 215, 0); // Dorado
  hud.textSize(80);
  hud.text("VICTORY!", width / 2, 80);
  
  if (winner && winner !== "DRAW") {
    hud.push();
    hud.translate(width / 2, height / 2 - 10);
    hud.scale(1.8); // Escalar al personaje para que se vea imponente
    // Forzar isFacingLeft a false para que siempre mire al frente/derecha
    drawPreview(winner.character, false); 
    hud.pop();
    
    hud.stroke(0);
    hud.strokeWeight(5);
    hud.fill(255);
    hud.textSize(54);
    hud.text(winner.character.name + " WINS", width / 2, height - 90);
  } else {
    hud.stroke(0);
    hud.strokeWeight(5);
    hud.fill(255);
    hud.textSize(54);
    hud.text("IT'S A DRAW", width / 2, height / 2);
  }
  
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.fill(200);
  hud.textSize(24);
  hud.text("Press ENTER to return to menu", width / 2, height - 50);
}

function drawTitleScreen() {
  // Fondo de pelea sutil
  hud.push();
  hud.imageMode(CORNER);
  hud.image(menuBg, 0, 0, width, height); 
  hud.fill(10, 10, 20, 120); // Capa oscura ligera
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();
  
  // Title
  hud.textAlign(CENTER, CENTER);
  hud.stroke(0);
  hud.strokeWeight(6);
  hud.fill(0, 255, 255);
  hud.textSize(90);
  hud.text("THE LAST FIGHTER", width/2, height/3 - 40);
  hud.stroke(0);
  hud.strokeWeight(4);
  hud.fill(255, 0, 255);
  hud.textSize(24);
  hud.text("CHOOSE YOUR DESTINY", width/2, height/3 + 30);
  
  // Buttons
  let options = ["PLAY", "INSTRUCTIONS", "CREDITS"];
  for (let i = 0; i < options.length; i++) {
    let y = height/2 + 30 + (i * 70);
    
    if (i === titleSelection) {
      hud.stroke(255, 215, 0);
      hud.strokeWeight(4);
      hud.fill(20, 20, 40);
      hud.rectMode(CENTER);
      hud.rect(width/2, y, 350, 50, 10);
      
      hud.noStroke();
      hud.fill(255, 215, 0);
      hud.textSize(32);
      hud.text("> " + options[i] + " <", width/2, y);
    } else {
      hud.stroke(0);
      hud.strokeWeight(4);
      hud.fill(150);
      hud.textSize(28);
      hud.text(options[i], width/2, y);
    }
  }
  
  hud.rectMode(CORNER); // Restaurar por seguridad
  
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.fill(150);
  hud.textSize(18);
  hud.text("Navigate with UP/DOWN or W/S  |  Press ENTER to select", width/2, height - 30);
}

function drawInstructions() {
  hud.push();
  hud.imageMode(CORNER);
  hud.image(menuBg, 0, 0, width, height);
  hud.fill(10, 10, 20, 220); // Capa mucho más opaca
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();

  hud.rectMode(CORNER); // Restaurar el modo de dibujado de rectángulos
  
  hud.textAlign(CENTER, TOP);
  hud.stroke(0);
  hud.strokeWeight(5);
  hud.fill(0, 255, 255);
  hud.textSize(50);
  hud.text("HOW TO PLAY", width/2, 40);
  
  hud.textAlign(CENTER, TOP);
  hud.textSize(24);
  
  // Player 1
  hud.push();
  hud.fill(20, 20, 40, 200);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(3);
  hud.rect(50, 120, 400, 200, 10);
  
  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.text("PLAYER 1 CONTROLS", 250, 140);
  hud.fill(200);
  hud.text("Move: W, A, S, D\nJump: SPACE\nBlock: G\nAttack: F", 250, 190);
  hud.pop();
  
  // Player 2
  hud.push();
  hud.fill(20, 20, 40, 200);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(3);
  hud.rect(width - 450, 120, 400, 200, 10);
  
  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.text("PLAYER 2 CONTROLS", width - 250, 140);
  hud.fill(200);
  hud.text("Move: Arrow Keys\nJump: SHIFT\nBlock: K\nAttack: J", width - 250, 190);
  hud.pop();
  
  // Mechanics
  hud.textAlign(CENTER, TOP);
  hud.stroke(0);
  hud.strokeWeight(4);
  hud.fill(255, 215, 0);
  hud.text("ADVANCED MECHANICS", width/2, 360);
  
  hud.strokeWeight(2);
  hud.fill(200);
  hud.textSize(20);
  hud.text("Basic Jump Attack: Jump + Attack\nCombo Finisher: Attack 3 times quickly\nUltimate Attack: Check your character's unique combination!", width/2, 410);
  
  hud.strokeWeight(3);
  hud.fill(150);
  hud.text("Press ENTER to return", width/2, height - 60);
}

function drawCredits() {
  hud.push();
  hud.imageMode(CORNER);
  hud.image(menuBg, 0, 0, width, height);
  hud.fill(10, 10, 20, 220); // Capa opaca
  hud.noStroke();
  hud.rectMode(CORNER);
  hud.rect(0, 0, width, height);
  hud.pop();

  hud.textAlign(CENTER, CENTER);
  
  hud.stroke(0);
  hud.strokeWeight(5);
  hud.fill(255, 0, 255);
  hud.textSize(50);
  hud.text("CREDITS", width/2, 80);
  
  hud.stroke(0);
  hud.strokeWeight(3);
  hud.fill(200);
  hud.textSize(24);
  hud.text("A retro 2.5D fighting game built entirely in Javascript.", width/2, 170);
  hud.text("Developed as a passion project to bring back the Arcade era.", width/2, 210);
  
  hud.strokeWeight(4);
  hud.fill(0, 255, 255);
  hud.textSize(36);
  hud.text("CREATED BY", width/2, 310);
  
  hud.strokeWeight(5);
  hud.fill(255, 215, 0);
  hud.textSize(42);
  hud.text("Jay Alvarez Baez", width/2, 380);
  hud.text("Julio Cesar Albadan Sarmiento", width/2, 440);
  
  hud.strokeWeight(3);
  hud.fill(150);
  hud.textSize(20);
  hud.text("Press ENTER to return", width/2, height - 40);
}
