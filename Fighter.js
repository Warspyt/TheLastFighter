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
    this.attackCooldown = 0;
    this.attackFrame = 0;
    this.attackRange = 60;
    
    this.angle = 0;
    this.wins = 0;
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
    this.vx = 0;
    this.vz = 0;

    // Límites del Ring (800x600 centrado en 0,0)
    this.x = constrain(this.x, -400 + this.w/2, 400 - this.w/2);
    this.z = constrain(this.z, -300 + this.depth/2, 300 - this.depth/2);

    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.isAttacking) {
      this.attackFrame++;
      if (this.attackFrame > 15) {
        this.isAttacking = false;
        this.attackFrame = 0;
      }
    }
  }

  move(dirX, dirZ) {
    if (!this.isBlocking) {
      this.vx = dirX * this.speed;
      this.vz = dirZ * this.speed;
    }
  }

  jump() {
    if (this.isGrounded && !this.isBlocking) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
    }
  }

  attack(opponent) {
    if (this.attackCooldown === 0 && !this.isBlocking) {
      this.isAttacking = true;
      this.attackCooldown = 25;
      this.attackFrame = 0;

      // Distancia real en 3D (plano XZ)
      let d = dist(this.x, this.z, opponent.x, opponent.z);
      
      // Colisión horizontal: la distancia debe ser menor que el rango de ataque + radio del rival
      let hitHorizontal = d < (this.attackRange + this.w/2 + opponent.w/2);

      // Colisión Vertical
      let hitVertical = abs(this.y - opponent.y) < (this.h/2 + opponent.h/2);

      if (hitHorizontal && hitVertical) {
        let damage = 10;
        if (opponent.isBlocking) {
          damage = 2; // Daño mitigado por bloqueo
        }
        opponent.health = max(opponent.health - damage, 0);
      }
    }
  }

  block(active) {
    this.isBlocking = active;
  }

  show(opponent) {
    push();
    
    // Calcular ángulo para mirar directamente al oponente
    if (opponent) {
      // atan2(x, z) nos da el ángulo de rotación sobre Y
      this.angle = atan2(opponent.x - this.x, opponent.z - this.z);
    }
    
    translate(this.x, this.y, this.z);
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

    // Visor frontal (ojos)
    push();
    fill(255);
    ambientMaterial(255);
    noStroke();
    translate(0, -this.h/4, this.depth/2 + 2); // Posicionado enfrente
    box(30, 10, 4);
    pop();

    // Hitbox de ataque visual
    if (this.isAttacking) {
      push();
      fill(255, 0, 0, 100);
      noStroke();
      translate(0, 0, this.depth/2 + this.attackRange/2);
      box(this.w, 25, this.attackRange);
      pop();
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
