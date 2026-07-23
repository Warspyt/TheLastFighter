let player1;
let player2;
let groundY = 150;
let roundTime = 99;
let roundTimer = 0;
let gameState = "fight"; // "fight", "roundover", "gameover"
let winner = null;
let hud; // Búfer 2D para interfaz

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

  // Actualizar lógica primero
  if (gameState === "fight") {
    handleInput();
    updateTimer();
  }
  
  player1.update();
  player2.update();

  // Actualizar cámara dinámica
  updateCamera();

  // Dibujar el Ring
  drawBackground();

  // Dibujar jugadores
  player1.show(player2);
  player2.show(player1);

  // Dibujar y superponer el HUD
  hud.clear();
  drawHUD();

  if (gameState !== "fight") {
    showRoundOverMessage();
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
  
  // Configurar cámara (se aleja si están lejos, se acerca si están cerca)
  let camHeight = -100 - (d * 0.1);
  let camDistance = 350 + (d * 0.6);
  
  camera(
    midX, camHeight, midZ + camDistance, // Ojo (Posición de la cámara)
    midX, 50, midZ,                      // Centro (Hacia donde mira)
    0, 1, 0                              // Eje Arriba
  );
}

function drawBackground() {
  // Dibujar el Ring (Plataforma principal)
  push();
  translate(0, groundY + 50, 0); // 50 es la mitad del alto del ring
  fill(45, 45, 60);
  ambientMaterial(45, 45, 60);
  stroke(30);
  box(800, 100, 600); // Ring de 800x600
  pop();
  
  // Línea perimetral del Ring (Límite visual)
  push();
  translate(0, groundY + 4, 0);
  fill(180, 50, 50);
  ambientMaterial(180, 50, 50);
  noStroke();
  box(790, 8, 590);
  pop();
  
  // Centro del Ring
  push();
  translate(0, groundY + 5, 0);
  fill(200);
  ambientMaterial(200);
  noStroke();
  cylinder(40, 2);
  pop();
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
  if (gameState === "fight") {
    // Saltos
    if (keyCode === player1.controls.jump) player1.jump();
    if (keyCode === player2.controls.jump) player2.jump();

    // Ataques
    if (keyCode === player1.controls.attack) player1.attack(player2);
    if (keyCode === player2.controls.attack) player2.attack(player1);
  } else if (gameState === "roundover") {
    // Reiniciar al presionar Enter
    if (keyCode === ENTER) {
      nextRound();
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
  let barHeight = 22;

  // --- Jugador 1: HUD izquierda ---
  hud.fill(50);
  hud.noStroke();
  hud.rect(50, 40, barWidth, barHeight, 4);
  let p1HealthWidth = map(player1.health, 0, player1.maxHealth, 0, barWidth);
  hud.fill(230, 70, 70);
  hud.rect(50, 40, p1HealthWidth, barHeight, 4);
  hud.fill(255);
  hud.textSize(16);
  hud.textAlign(LEFT, CENTER);
  hud.text("PLAYER 1 (WASD/Espacio | Ataque:F Bloqueo:G)", 50, 25);
  hud.text("Victorias: " + player1.wins, 50, 80);

  // --- Jugador 2: HUD derecha ---
  hud.fill(50);
  hud.rect(width - 50 - barWidth, 40, barWidth, barHeight, 4);
  let p2HealthWidth = map(player2.health, 0, player2.maxHealth, 0, barWidth);
  hud.fill(70, 140, 230);
  hud.rect(width - 50 - barWidth, 40, p2HealthWidth, barHeight, 4);
  hud.fill(255);
  hud.textAlign(RIGHT, CENTER);
  hud.text("PLAYER 2 (Flechas/Shift | Ataque:J Bloqueo:K)", width - 50, 25);
  hud.text("Victorias: " + player2.wins, width - 50, 80);

  // --- Cronómetro Central ---
  hud.fill(255, 230, 100);
  hud.rectMode(CENTER);
  hud.rect(width/2, 50, 70, 50, 6);
  hud.fill(0);
  hud.textAlign(CENTER, CENTER);
  hud.textSize(28);
  hud.text(roundTime, width/2, 50);
  hud.rectMode(CORNER);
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
