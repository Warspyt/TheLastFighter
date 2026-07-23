let player1;
let player2;
let groundY = 150;
let roundTime = 99;
let roundTimer = 0;
let gameState = "menu"; // "menu", "fight", "roundover", "gameover"
let winner = null;
let hud; // Búfer 2D para interfaz
let stages = [];
let menuSelectionIndex = 0;
let selectedStageIndex = 0;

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
  
  // Iluminación
  ambientLight(150);
  directionalLight(255, 255, 255, 0.5, 0.8, -0.5);

  // Separar lógica de Menú vs Pelea
  if (gameState === "menu") {
    // Efecto de cámara rotando lentamente para la vista previa
    let camRadius = 800;
    let camX = cos(frameCount * 0.005) * camRadius;
    let camZ = sin(frameCount * 0.005) * camRadius;
    camera(camX, -200, camZ, 0, 50, 0, 0, 1, 0);
    
    // Si elige Random (4), cicla los fondos. Si no, muestra el seleccionado
    let previewIndex = menuSelectionIndex === 4 ? floor(frameCount / 60) % 4 : menuSelectionIndex;
    drawBackground(previewIndex);
    
    hud.clear();
    drawMenu();
  } else {
    // --- Lógica y Renderizado de Pelea ---
    if (gameState === "fight") {
      handleInput();
      updateTimer();
    }
    
    player1.update();
    player2.update();

    updateCamera();
    drawBackground(selectedStageIndex); // Dibuja el escenario seleccionado

    player1.show(player2);
    player2.show(player1);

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
  hud.text("W/S o ARRIBA/ABAJO para navegar  -  ENTER para seleccionar", width/2, height - 50);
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
  if (gameState === "menu") {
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
    // Volver al menú al presionar Enter
    if (keyCode === ENTER) {
      gameState = "menu";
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
  
  // Fondo de la barra
  hud.noStroke();
  hud.fill(50, 0, 0);
  hud.rect(50, 50, barWidth, barHeight, 4);
  // Barra de vida
  let p1HealthWidth = map(player1.health, 0, player1.maxHealth, 0, barWidth);
  hud.fill(255, 50, 50);
  hud.rect(50, 50, p1HealthWidth, barHeight, 4);
  
  // Texto
  hud.fill(0, 255, 255);
  hud.textSize(14);
  hud.textAlign(LEFT, CENTER);
  hud.text("PLAYER 1 (WASD / Espacio)", 50, 35);
  hud.fill(255);
  hud.text("Wins: " + player1.wins, 50 + barWidth - 60, 35);
  hud.pop();

  // --- Pantalla / Marco para Jugador 2 ---
  hud.push();
  let p2X = width - 40 - (barWidth + 20);
  hud.stroke(255, 0, 255, 180); // Borde magenta brillante
  hud.strokeWeight(2);
  hud.fill(20, 20, 30, 180);
  hud.rect(p2X, 20, barWidth + 20, barHeight + 40, 8);
  
  // Fondo de la barra
  hud.noStroke();
  hud.fill(0, 0, 50);
  hud.rect(p2X + 10, 50, barWidth, barHeight, 4);
  // Barra de vida alineada a la derecha
  let p2HealthWidth = map(player2.health, 0, player2.maxHealth, 0, barWidth);
  hud.fill(50, 150, 255);
  hud.rect(p2X + 10 + (barWidth - p2HealthWidth), 50, p2HealthWidth, barHeight, 4);
  
  // Texto
  hud.fill(255, 0, 255);
  hud.textSize(14);
  hud.textAlign(RIGHT, CENTER);
  hud.text("PLAYER 2 (Flechas / Shift)", p2X + barWidth + 10, 35);
  hud.fill(255);
  hud.textAlign(LEFT, CENTER);
  hud.text("Wins: " + player2.wins, p2X + 10, 35);
  hud.pop();

  // --- Cronómetro (Contorno de Reloj) ---
  hud.push();
  hud.translate(width/2, 50);
  
  // Aro exterior del reloj
  hud.stroke(255, 215, 0, 220); // Dorado brillante
  hud.strokeWeight(4);
  hud.fill(15, 15, 25, 240); // Cristal oscuro
  hud.circle(0, 0, 70); 
  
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
  if (player1.health <= 0) {
    player2.wins++;
    winner = "Player 2";
    gameState = "roundover";
  } else if (player2.health <= 0) {
    player1.wins++;
    winner = "Player 1";
    gameState = "roundover";
  }
}

function determineWinnerByHealth() {
  if (player1.health > player2.health) {
    player1.wins++;
    winner = "Player 1";
  } else if (player2.health > player1.health) {
    player2.wins++;
    winner = "Player 2";
  } else {
    winner = "Empate";
  }
}

function showRoundOverMessage() {
  hud.fill(0, 0, 0, 150);
  hud.rect(0, 0, width, height);

  hud.fill(255);
  hud.textAlign(CENTER, CENTER);
  hud.textSize(42);
  if (winner === "Empate") {
    hud.text("¡TIEMPO AGOTADO: EMPATE!", width/2, height/2 - 30);
  } else {
    hud.text("¡GANADOR DE LA RONDA: " + winner.toUpperCase() + "!", width/2, height/2 - 30);
  }
  
  hud.textSize(20);
  hud.fill(255, 230, 100);
  hud.text("Presiona ENTER para la siguiente ronda", width/2, height/2 + 30);
}

function nextRound() {
  player1.reset(-150, groundY, 0);
  player2.reset(150, groundY, 0);
  roundTime = 99;
  gameState = "fight";
  winner = null;
}
