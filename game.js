let player1;
let player2;
let groundY = 150;
let roundTime = 99;
let roundTimer = 0;
let gameState = "charSelect"; // "charSelect", "menu", "fight", "roundover", "gameover"
let winner = null;
let hud; // Búfer 2D para interfaz
let stages = [];
let characters = [];
let menuSelectionIndex = 0;
let selectedStageIndex = 0;
let p1CharIndex = 0;
let p2CharIndex = 0;
let p1Ready = false;
let p2Ready = false;

function preload() {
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
      ultimateName: "CAPTAIN STORM"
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
      ultimateName: "MAGNETIC SHOCKWAVE"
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
      ultimateName: "PLASMA CANNON"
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
        walk: [51, 52, 53, 54, 55, 56], 
        attack: [42, 43, 44, 45], 
        jump: [22, 23, 24],
        block: [11],
        jumpAttack: [33, 34],
        comboFinisher: [92, 93, 94],
        strongAttack: [82, 83, 84, 85]
      },
      ultimateName: "OROCHI NAGI"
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
    camera(0, 0, (height/2.0) / tan(PI*30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    drawCharSelect();
  } else if (gameState === "menu") {
    // Efecto de cámara rotando lentamente para la vista previa
    let camRadius = 800;
    let camX = cos(frameCount * 0.005) * camRadius;
    let camZ = sin(frameCount * 0.005) * camRadius;
    camera(camX, -200, camZ, 0, 50, 0, 0, 1, 0);
    
    let previewIndex = menuSelectionIndex === 4 ? floor(frameCount / 60) % 4 : menuSelectionIndex;
    drawBackground(previewIndex);
    
    hud.clear();
    drawMenu();
  } else if (gameState === "prebattle") {
    camera(0, 0, (height/2.0) / tan(PI*30.0 / 180.0), 0, 0, 0, 0, 1, 0);
    hud.clear();
    drawPreBattle();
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

    // SOLUCIÓN AL BUG DE TRANSPARENCIA: ORDEN Z (Back-to-Front)
    // Dibujamos primero al jugador más alejado de la cámara.
    // Dado que la cámara mira desde +Z hacia -Z, el jugador con Z más pequeño está más lejos.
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
      showRoundOverMessage();
    }
  }

  // Renderizar HUD estático ignorando la cámara 3D
  push();
  resetMatrix();
  camera(0, 0, (height/2.0) / tan(PI*30.0 / 180.0), 0, 0, 0, 0, 1, 0); // Cámara por defecto para 2D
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
  
  let bg = stages[stageIdx].bg;
  let fl = stages[stageIdx].floor;

  // Fondo del escenario hiper-escalado
  push();
  translate(0, -400, -3500); 
  noStroke();
  texture(bg);
  plane(16000, 9000); 
  pop();

  // Suelo extendido masivamente
  push();
  translate(0, groundY + 50, 0); 
  noStroke();
  texture(fl);
  box(12000, 100, 12000); 
  pop();
}

function drawPreBattle() {
  hud.background(10, 10, 20);
  
  hud.textAlign(CENTER, CENTER);
  hud.fill(255, 215, 0);
  hud.textSize(48);
  hud.text("ADVANCED CONTROLS", width/2, 60);
  
  hud.textSize(24);
  hud.fill(255);
  hud.text("Learn your moves before the fight!", width/2, 110);
  
  // P1 Controls
  hud.push();
  hud.translate(width/4, height/2 - 20);
  hud.fill(20, 20, 40, 200);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(3);
  hud.rect(-180, -120, 360, 280, 10);
  
  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.textSize(28);
  hud.text("PLAYER 1", 0, -80);
  
  let p1Ult = player1.character ? player1.character.ultimateName : "ULTIMATE SMASH";
  hud.fill(255);
  hud.textSize(18);
  hud.text("Basic Jump Attack: SPACE + F", 0, -20);
  hud.text("Combo Finisher: F x3", 0, 20);
  hud.fill(255, 50, 50);
  hud.text("Ultimate: " + p1Ult, 0, 70);
  hud.fill(200);
  hud.textSize(14);
  hud.text("(Press G, G, F)", 0, 100);
  hud.pop();
  
  // P2 Controls
  hud.push();
  hud.translate(3 * width/4, height/2 - 20);
  hud.fill(20, 20, 40, 200);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(3);
  hud.rect(-180, -120, 360, 280, 10);
  
  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.textSize(28);
  hud.text("PLAYER 2", 0, -80);
  
  let p2Ult = player2.character ? player2.character.ultimateName : "ULTIMATE SMASH";
  hud.fill(255);
  hud.textSize(18);
  hud.text("Basic Jump Attack: SHIFT + J", 0, -20);
  hud.text("Combo Finisher: J x3", 0, 20);
  hud.fill(255, 50, 50);
  hud.text("Ultimate: " + p2Ult, 0, 70);
  hud.fill(200);
  hud.textSize(14);
  hud.text("(Press K, K, J)", 0, 100);
  hud.pop();
  
  hud.fill(255);
  hud.textSize(24);
  hud.text("Press ENTER to start the match!", width/2, height - 50);
}

function drawMenu() {
  hud.fill(0, 0, 0, 160);
  hud.noStroke();
  hud.rect(0, 0, width, height);
  
  hud.textAlign(CENTER, CENTER);
  hud.fill(0, 255, 255);
  hud.textSize(54);
  hud.text("SELECT STAGE", width/2, 100);
  
  let options = ["Cyberpunk City", "Golden Bridge", "Desert Ruins", "Urban Street", "Random"];
  
  hud.textSize(32);
  for (let i = 0; i < options.length; i++) {
    let y = 200 + i * 50;
    if (i === menuSelectionIndex) {
      hud.fill(255, 255, 0);
      hud.text("► " + options[i] + " ◄", width/2, y);
    } else {
      hud.fill(200);
      hud.text(options[i], width/2, y);
    }
  }
  
  hud.textSize(16);
  hud.fill(180);
  hud.text("W/S or UP/DOWN to navigate  -  ENTER to select", width/2, height - 50);
}

function drawCharSelect() {
  hud.background(10, 10, 25);
  hud.textAlign(CENTER, CENTER);
  hud.fill(0, 255, 255);
  hud.textSize(48);
  hud.text("SELECT CHARACTER", width/2, 60);
  
  let options = [];
  for (let i = 0; i < characters.length; i++) {
    options.push(characters[i].name);
  }
  options.push("RANDOM");
  // Contenedor Jugador 1
  hud.push();
  hud.translate(width/4, height/2 + 20);
  hud.fill(20, 20, 40);
  hud.stroke(0, 255, 255);
  hud.strokeWeight(4);
  hud.rect(-150, -150, 300, 300, 10);
  
  hud.noStroke();
  hud.fill(0, 255, 255);
  hud.textSize(24);
  hud.text("PLAYER 1", 0, -120);
  
  hud.textSize(20);
  for(let i = 0; i < options.length; i++) {
    if (i === p1CharIndex) hud.fill(255, 255, 0);
    else hud.fill(200);
    hud.text(options[i], 0, -70 + i * 35); // Reajuste de altura para dar cabida a más personajes
  }
  
  if (p1Ready) {
    hud.fill(0, 255, 0);
    hud.textSize(28);
    hud.text("READY!", 0, 110);
  }
  hud.pop();
  
  // Contenedor Jugador 2
  hud.push();
  hud.translate(3 * width/4, height/2 + 20);
  hud.fill(20, 20, 40);
  hud.stroke(255, 0, 255);
  hud.strokeWeight(4);
  hud.rect(-150, -150, 300, 300, 10);
  
  hud.noStroke();
  hud.fill(255, 0, 255);
  hud.textSize(24);
  hud.text("PLAYER 2", 0, -120);
  
  hud.textSize(20);
  for(let i = 0; i < options.length; i++) {
    if (i === p2CharIndex) hud.fill(255, 255, 0);
    else hud.fill(200);
    hud.text(options[i], 0, -70 + i * 35);
  }
  
  if (p2Ready) {
    hud.fill(0, 255, 0);
    hud.textSize(28);
    hud.text("READY!", 0, 110);
  }
  hud.pop();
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
  let totalOptions = characters.length + 1;
  
  if (gameState === "charSelect") {
    if (!p1Ready) {
      if (keyCode === 87) { p1CharIndex = (p1CharIndex - 1 + totalOptions) % totalOptions; }
      if (keyCode === 83) { p1CharIndex = (p1CharIndex + 1) % totalOptions; }
      if (keyCode === 70) { 
        p1Ready = true; 
        if (p1CharIndex === characters.length) p1CharIndex = floor(random(characters.length));
      }
    }
    if (!p2Ready) {
      if (keyCode === UP_ARROW) { p2CharIndex = (p2CharIndex - 1 + totalOptions) % totalOptions; }
      if (keyCode === DOWN_ARROW) { p2CharIndex = (p2CharIndex + 1) % totalOptions; }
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
    if (keyCode === 87 || keyCode === UP_ARROW) {
      menuSelectionIndex--;
      if (menuSelectionIndex < 0) menuSelectionIndex = 4;
    }
    if (keyCode === 83 || keyCode === DOWN_ARROW) {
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
      gameState = "fight";
      player1.reset(-150, groundY, 0);
      player2.reset(150, groundY, 0);
      roundTime = 99;
      winner = null;
    }
  } else if (gameState === "fight") {
    // Saltos
    if (keyCode === player1.controls.jump) player1.jump();
    if (keyCode === player2.controls.jump) player2.jump();

    // Ataques
    if (keyCode === player1.controls.attack) player1.attack(player2);
    if (keyCode === player2.controls.attack) player2.attack(player1);
  } else if (gameState === "roundover") {
    // Volver al inicio (selección de personaje) al presionar Enter
    if (keyCode === ENTER) {
      p1Ready = false;
      p2Ready = false;
      gameState = "charSelect";
    }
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
  hud.stroke(0, 255, 255); // Borde cyan
  hud.strokeWeight(2); // Mismo grosor
  hud.fill(255);
  hud.textSize(20);
  hud.textAlign(LEFT, TOP);
  hud.text(p1Name + " (Wins: " + player1.wins + ")", 50, 25);
  
  hud.textAlign(LEFT, BOTTOM); // Alineación inferior simétrica
  hud.text("(W/S/A/D: Move | Space: Jump | F: Attack)", 50, height - 30);
  hud.pop();
  
  // --- Pantalla / Marco para Jugador 2 ---
  hud.push();
  let p2BoxX = width - 410; // Ajustado para mantener simetría
  hud.stroke(255, 0, 255, 180); // Borde magenta brillante
  hud.strokeWeight(2);
  hud.fill(20, 20, 30, 180);
  hud.rect(p2BoxX, 20, barWidth + 20, barHeight + 40, 8); // Contenedor pantalla
  
  // Controles P2
  hud.stroke(255, 0, 255); // Borde magenta
  hud.strokeWeight(2); // Mismo grosor
  hud.fill(255);
  hud.textAlign(RIGHT, BOTTOM); // Alineación inferior simétrica
  hud.textSize(20);
  hud.text("(Arrows: Move | Shift: Jump | J: Attack)", width - 50, height - 30);

  // Barras de vida J2
  let p2Name = player2.character ? player2.character.name : "PLAYER 2";
  hud.fill(255, 0, 0);
  hud.rect(width - 400, 50, 350, 20); // Ancho de barra ajustado a 350
  hud.fill(0, 255, 0);
  let p2HealthWidth = 350 * (player2.health / player2.maxHealth);
  hud.rect(width - 400 + (350 - p2HealthWidth), 50, p2HealthWidth, 20);
  
  // Textos J2
  hud.stroke(255, 0, 255); // Borde magenta
  hud.strokeWeight(2);
  hud.fill(255);
  hud.textAlign(RIGHT, TOP);
  hud.text("(Wins: " + player2.wins + ") " + p2Name, width - 50, 25);
  hud.pop();

  // --- Cronómetro (Contorno de Reloj) ---
  hud.push();
  hud.translate(width/2, 50);
  
  hud.noStroke();
  hud.fill(15, 15, 25, 240); // Cristal oscuro
  hud.circle(0, 0, 70);
  
  let timeRatio = roundTime / 99.0;
  hud.stroke(255, 215, 0, 220); // Dorado brillante
  hud.strokeWeight(4);
  hud.noFill();
  // El arco decrece a medida que el tiempo se agota
  hud.arc(0, 0, 70, 70, -PI/2, -PI/2 + (TWO_PI * timeRatio));
  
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

function showRoundOverMessage() {
  hud.fill(0, 0, 0, 200);
  hud.rect(0, height / 2 - 80, width, 160);

  hud.textAlign(CENTER, CENTER);
  hud.fill(255, 255, 0);
  hud.textSize(54);
  
  if (winner === "DRAW") {
    hud.text("DOUBLE K.O. - DRAW!", width / 2, height / 2 - 20);
  } else if (winner) {
    let winName = winner.character ? winner.character.name : "PLAYER";
    hud.text("K.O. - " + winName + " WINS!", width / 2, height / 2 - 20);
  } else {
    hud.text("TIME OVER!", width / 2, height / 2 - 20);
  }
  
  hud.textSize(24);
  hud.fill(255);
  hud.text("Press ENTER to return to menu", width / 2, height / 2 + 40);
}

function nextRound() {
  player1.reset(-150, groundY, 0);
  player2.reset(150, groundY, 0);
  roundTime = 99;
  gameState = "fight";
  winner = null;
}
