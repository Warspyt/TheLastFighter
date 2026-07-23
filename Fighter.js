class Fighter {
  constructor(x, y, z, color, controls) {
    this.x = x;
    this.y = y - 55; // Ajuste para que 'y' sea el centro (h=110)
    this.z = z;
    this.w = 60;
    this.h = 110;
    this.depth = 60;
    this.color = color;
    this.controls = controls;
    this.character = null;

    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.speed = 6;
    this.gravity = 0.8;
    this.jumpForce = -15;
    this.groundY = 150; 
    this.isGrounded = false;

    this.health = 100;
    this.maxHealth = 100;
    this.isBlocking = false;
    this.isAttacking = false;
    this.hurtTimer = 0;
    this.attackCooldown = 0;
    this.attackFrame = 0;
    this.attackRange = 60;
    
    // Combo & Secret Input logic
    this.comboCount = 0;
    this.lastAttackTime = 0;
    this.inputBuffer = [];
    this.lastInputTime = 0;
    this.attackType = "normal"; // normal, jump, combo, strong
    
    this.angle = 0;
    this.wins = 0;
  }

  setCharacter(config) {
    this.character = config;
  }

  update() {
    this.vy += this.gravity;
    this.y += this.vy;

    // Colisión con el suelo (y es el centro, los pies están en y + h/2)
    let feetY = this.y + this.h / 2;
    if (feetY >= this.groundY) {
      this.y = this.groundY - this.h / 2;
      this.vy = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    this.x += this.vx;
    this.z += this.vz;

    // Límites del Ring (800x600 centrado en 0,0)
    this.x = constrain(this.x, -400 + this.w/2, 400 - this.w/2);
    this.z = constrain(this.z, -300 + this.depth/2, 300 - this.depth/2);

    if (frameCount - this.lastInputTime > 45) {
      this.inputBuffer = []; // Limpiar buffer si hay pausa
    }

    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.hurtTimer > 0) this.hurtTimer--;
    if (this.isAttacking) {
      this.attackFrame++;
      let maxFrames = 15;
      // Las animaciones de combos y ataques fuertes deben durar más tiempo en pantalla
      if (this.attackType === "strong" || this.attackType === "combo") {
        maxFrames = 35;
      }
      if (this.attackFrame > maxFrames) {
        this.isAttacking = false;
        this.attackFrame = 0;
      }
    }
  }

  move(dirX, dirZ) {
    if (!this.isBlocking) {
      this.vx = dirX * this.speed;
      this.vz = dirZ * this.speed;
    } else {
      this.vx = 0;
      this.vz = 0;
    }
  }

  jump() {
    if (this.isGrounded && !this.isBlocking) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
    }
  }

  attack(opponent) {
    // Permite machacar el botón: si el cooldown es bajo, o si ya estás atacando normalmente (cancelación de combo)
    let canAttack = (this.attackCooldown <= 5) || (this.isAttacking && this.attackType === "normal");
    
    if (canAttack && !this.isBlocking) {
      this.isAttacking = true;
      this.attackCooldown = 15; // Enfriamiento rápido
      this.attackFrame = 0;
      
      // Registrar botón en Input Buffer
      this.inputBuffer.push('A');
      this.lastInputTime = frameCount;
      if (this.inputBuffer.length > 3) this.inputBuffer.shift();

      this.attackType = "normal";
      let damage = 10;
      let cScale = this.character ? (this.character.scale || 1.0) : 1.0;
      let attackRange = 160 * cScale; 

      // Evaluar secuencias especiales y combos
      let abstractCombo = this.character && this.character.ultimateCombo ? this.character.ultimateCombo.join('') : "BBA";
      if (this.inputBuffer.join('') === abstractCombo) {
        this.attackType = "strong";
        damage = 35;
        attackRange = 250 * cScale; // Más rango
        this.attackCooldown = 40; // Cooldown largo como penalidad por usar el ultimate
        this.inputBuffer = []; // Limpiar buffer
        this.comboCount = 0;
      } else if (!this.isGrounded) {
        this.attackType = "jump";
        damage = 15;
        attackRange = 280 * cScale; // Ataque aéreo / a distancia
        this.comboCount = 0;
      } else {
        // Combo normal de 3 golpes
        if (frameCount - this.lastAttackTime < 50) {
          this.comboCount++;
        } else {
          this.comboCount = 1;
        }
        this.lastAttackTime = frameCount;
        
        if (this.comboCount >= 3) {
          this.attackType = "combo";
          damage = 25;
          attackRange = 200 * cScale;
          this.attackCooldown = 35; // Penalidad por combo finisher
          this.comboCount = 0;
        }
      }

      // Hit detection
      let distX = abs(this.x - opponent.x);
      let distZ = abs(this.z - opponent.z);
      
      if (distX < (this.w/2 + opponent.w/2 + attackRange) && distZ < 60) {
        if (opponent.isBlocking) {
          damage = Math.floor(damage * 0.2); // Daño mitigado
        }
        opponent.health = max(opponent.health - damage, 0);
        opponent.hurtTimer = 15; // Activar feedback visual de dolor
      }
    }
  }

  block(active) {
    if (active && !this.isBlocking) {
      // Registrar botón en Input Buffer al momento de presionar
      this.inputBuffer.push('B');
      this.lastInputTime = frameCount;
      if (this.inputBuffer.length > 3) this.inputBuffer.shift();
    }
    this.isBlocking = active;
  }

  show(opponent) {
    push();
    translate(this.x, this.y, this.z);

    if (this.character && this.character.img) {
      // --- BILLBOARDING (SPRITES 2D) ---
      let img = this.character.img;
      let cols = this.character.cols || 8;
      let rows = this.character.rows || 1;
      let anims = this.character.animations || { idle: [0], walk: [0], attack: [0], jump: [0] };
      
      let frameW = img.width / cols;
      let frameH = img.height / rows;
      
      // Lógica de Animación Fluida (Arreglos)
      let activeAnim = anims.idle; // Idle por defecto
      if (this.hurtTimer > 0) activeAnim = anims.hurt || [anims.idle[0]]; // Animación de dolor o paralización
      else if (this.isAttacking) {
        if (this.attackType === "strong") activeAnim = anims.strongAttack || anims.attack;
        else if (this.attackType === "combo") activeAnim = anims.comboFinisher || anims.attack;
        else if (this.attackType === "jump") activeAnim = anims.jumpAttack || anims.attack;
        else activeAnim = anims.attack;
      } 
      else if (this.isBlocking) activeAnim = anims.block || [anims.idle[0]]; // Se congela si no hay frame de defensa
      else if (abs(this.vx) > 0 || abs(this.vz) > 0) activeAnim = anims.walk;
      else if (!this.isGrounded) activeAnim = anims.jump;
      
      // Ciclado de fotogramas (cambia cada 5 cuadros del juego)
      let animSpeed = 5;
      let frameIndex = activeAnim[floor(frameCount / animSpeed) % activeAnim.length];
      
      let col = frameIndex % cols;
      let row = floor(frameIndex / cols);
      
      // Coordenadas UV
      let u1 = (col * frameW) / img.width;
      let v1 = (row * frameH) / img.height;
      let u2 = ((col + 1) * frameW) / img.width;
      let v2 = ((row + 1) * frameH) / img.height;
      
      fill(255); // Relleno blanco de seguridad para WebGL
      noStroke();
      if (this.hurtTimer > 0) tint(255, 0, 0); // Filtro rojo
      else tint(255); // Blanco puro (equivalente a noTint pero sin causar crasheos en WebGL)
      texture(img);
      textureMode(NORMAL);
      
      // Voltear el sprite si el oponente está a la izquierda
      let isFacingLeft = (opponent && opponent.x < this.x);
      if (this.character.flipDefault) {
        isFacingLeft = !isFacingLeft;
      }
      
      // Aplicamos la Escala Proporcional y los hacemos MASIVOS
      // PERO respetando la Relación de Aspecto nativa del sprite para no deformarlos
      let cScale = this.character.scale || 1.0;
      let aspectRatio = frameW / frameH;
      
      let drawH = this.h * 3.5 * cScale; 
      let drawW = drawH * aspectRatio;
      
      // Ajustar altura para que no atraviese el suelo
      let offset_Y = this.h/2 - drawH/2;
      
      push();
      translate(0, offset_Y, 0); // Desplazar hacia arriba visualmente
      
      beginShape();
      if (isFacingLeft) {
        vertex(-drawW/2, -drawH/2, 0, u2, v1);
        vertex( drawW/2, -drawH/2, 0, u1, v1);
        vertex( drawW/2,  drawH/2, 0, u1, v2);
        vertex(-drawW/2,  drawH/2, 0, u2, v2);
      } else {
        vertex(-drawW/2, -drawH/2, 0, u1, v1);
        vertex( drawW/2, -drawH/2, 0, u2, v1);
        vertex( drawW/2,  drawH/2, 0, u2, v2);
        vertex(-drawW/2,  drawH/2, 0, u1, v2);
      }
      endShape(CLOSE);
      pop(); // Restaurar el offset Y
      
      // Red box removed

    } else {
      // --- GEOMETRÍA ORIGINAL 3D (Fallback) ---
      if (opponent) {
        this.angle = atan2(opponent.x - this.x, opponent.z - this.z);
      }
      rotateY(this.angle);

      if (this.isBlocking) {
        fill(100, 100, 150);
        ambientMaterial(100, 100, 150);
      } else if (this.isAttacking) {
        fill(255, 100, 100);
        ambientMaterial(255, 100, 100);
      } else {
        fill(this.color);
        ambientMaterial(this.color);
      }
      
      stroke(255);
      strokeWeight(2);
      box(this.w, this.h, this.depth);

      // Visor frontal
      push();
      fill(255);
      ambientMaterial(255);
      noStroke();
      translate(0, -this.h/4, this.depth/2 + 2);
      box(30, 10, 4);
      pop();

      // Hitbox visual 3D
      if (this.isAttacking) {
        push();
        fill(255, 0, 0, 100);
        noStroke();
        translate(0, 0, this.depth/2 + this.attackRange/2);
        box(this.w, 25, this.attackRange);
        pop();
      }
    }

    pop();
  }

  reset(x, y, z) {
    this.x = x;
    this.y = y - this.h/2; // Ajustar y al centro
    this.z = z;
    this.health = this.maxHealth;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.isBlocking = false;
    this.isAttacking = false;
  }
}
