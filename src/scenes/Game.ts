import Phaser from 'phaser';

const WORLD_W = 1600;
const WORLD_H = 240;

// [x, y, tileCount]
const PLATFORM_DATA: [number, number, number][] = [
  [80,  168, 4],
  [196, 140, 5],
  [340, 152, 4],
  [444, 116, 6],
  [576, 144, 5],
  [700, 160, 4],
  [800, 124, 6],
  [940, 140, 5],
  [1060, 108, 5],
  [1164, 148, 6],
  [1304, 132, 5],
  [1420, 152, 4],
];

// [x, y] – placed on or near platforms
const ENEMY_DATA: [number, number][] = [
  [270,  188],
  [460,   88],
  [620,  116],
  [830,   96],
  [980,  188],
  [1200, 120],
  [1370, 188],
  [1450, 124],
];

// [x, y] – flying bats that patrol in the air
const FLYING_ENEMY_DATA: [number, number][] = [
  [160,  140],
  [380,  100],
  [540,  120],
  [720,   90],
  [900,  130],
  [1100, 100],
  [1300, 110],
  [1500,  85],
];

export class Game extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private miniDino!: Phaser.Physics.Arcade.Sprite;
  private enemies!: Phaser.Physics.Arcade.Group;
  private flyingEnemies!: Phaser.Physics.Arcade.Group;
  private bullets!: Phaser.Physics.Arcade.Group;
  private grounds!: Phaser.Physics.Arcade.StaticGroup;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private hp = 3;
  private hpDisplay!: Phaser.GameObjects.Text;
  private isDinoMounted = false;
  private facingRight = true;
  private canShoot = true;
  private mountPrompt!: Phaser.GameObjects.Text;
  private invincible = false;
  private gameOver = false;

  constructor() {
    super('Game');
  }

  create(): void {
    this.hp = 3;
    this.isDinoMounted = false;
    this.facingRight = true;
    this.canShoot = true;
    this.invincible = false;
    this.gameOver = false;

    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);

    // Background layers
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x3377CC, 0x3377CC, 0x88AADD, 0x88AADD, 1);
    bg.fillRect(0, 0, WORLD_W, WORLD_H);
    bg.setScrollFactor(0.1);

    // Distant hills
    const hills = this.add.graphics();
    hills.fillStyle(0x5B9B3B);
    for (let i = 0; i < 14; i++) {
      hills.fillEllipse(i * 130 + 65, 200, 150, 70);
    }
    hills.setScrollFactor(0.25);

    // Ground tiles
    this.grounds = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_W; x += 16) {
      const tile = this.grounds.create(x + 8, 232, 'ground') as Phaser.Physics.Arcade.Image;
      tile.refreshBody();
      const tile2 = this.grounds.create(x + 8, 248, 'ground') as Phaser.Physics.Arcade.Image;
      tile2.refreshBody();
    }

    // Platforms
    this.platforms = this.physics.add.staticGroup();
    for (const [px, py, count] of PLATFORM_DATA) {
      for (let i = 0; i < count; i++) {
        const tile = this.platforms.create(px + i * 16 + 8, py, 'platform') as Phaser.Physics.Arcade.Image;
        tile.refreshBody();
      }
    }

    // Goal flag
    this.add.image(1568, 200, 'goal');

    // Bullets (no gravity)
    this.bullets = this.physics.add.group({ maxSize: 6 });

    // Player
    this.player = this.physics.add.sprite(40, 195, 'player');
    this.player.setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(14, 22);
    (this.player.body as Phaser.Physics.Arcade.Body).setOffset(1, 1);

    // Mini dino (placed mid-level)
    this.miniDino = this.physics.add.sprite(480, 192, 'minidino');
    this.miniDino.setCollideWorldBounds(true);
    (this.miniDino.body as Phaser.Physics.Arcade.Body).setSize(28, 16);
    (this.miniDino.body as Phaser.Physics.Arcade.Body).setOffset(2, 4);

    // Enemies
    this.enemies = this.physics.add.group();
    for (const [ex, ey] of ENEMY_DATA) {
      const e = this.enemies.create(ex, ey, 'enemy') as Phaser.Physics.Arcade.Sprite;
      e.setData('dir', Math.random() > 0.5 ? 1 : -1);
      e.setData('speed', 35 + Math.floor(Math.random() * 25));
      (e.body as Phaser.Physics.Arcade.Body).setSize(12, 14);
      (e.body as Phaser.Physics.Arcade.Body).setOffset(1, 4);
    }

    // Flying enemies (bats – no gravity, hover and patrol)
    this.flyingEnemies = this.physics.add.group();
    for (const [fx, fy] of FLYING_ENEMY_DATA) {
      const fe = this.flyingEnemies.create(fx, fy, 'flyenemy') as Phaser.Physics.Arcade.Sprite;
      const body = fe.body as Phaser.Physics.Arcade.Body;
      body.allowGravity = false;
      body.setSize(14, 8);
      body.setOffset(3, 2);
      fe.setData('dir', Math.random() > 0.5 ? 1 : -1);
      fe.setData('speed', 40 + Math.floor(Math.random() * 30));
      fe.setData('baseY', fy);
      fe.setData('phase', Math.random() * Math.PI * 2);
    }

    // Colliders
    this.physics.add.collider(this.player, this.grounds);
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.miniDino, this.grounds);
    this.physics.add.collider(this.miniDino, this.platforms);
    this.physics.add.collider(this.enemies, this.grounds);
    this.physics.add.collider(this.enemies, this.platforms);

    // Bullets vs enemies
    this.physics.add.overlap(
      this.bullets, this.enemies,
      (bullet, enemy) => {
        this.killBullet(bullet as Phaser.Physics.Arcade.Image);
        (enemy as Phaser.Physics.Arcade.Sprite).destroy();
        this.cameras.main.shake(80, 0.003);
      }
    );

    // Bullets vs flying enemies
    this.physics.add.overlap(
      this.bullets, this.flyingEnemies,
      (bullet, enemy) => {
        this.killBullet(bullet as Phaser.Physics.Arcade.Image);
        (enemy as Phaser.Physics.Arcade.Sprite).destroy();
        this.cameras.main.shake(80, 0.003);
      }
    );

    // Player vs enemies (damage)
    this.physics.add.overlap(this.player, this.enemies, () => {
      this.takeDamage();
    });

    // Player vs flying enemies (damage)
    this.physics.add.overlap(this.player, this.flyingEnemies, () => {
      this.takeDamage();
    });

    // Camera
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // HUD
    this.hpDisplay = this.add.text(8, 8, '', {
      fontSize: '10px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 3,
    }).setScrollFactor(0);
    this.refreshHP();

    this.add.text(160, 8, 'SUPER BATTLES', {
      fontSize: '9px',
      color: '#FFFF44',
      stroke: '#000',
      strokeThickness: 2,
    }).setScrollFactor(0).setOrigin(0.5, 0);

    this.add.text(160, 20, 'ARROWS=Move  UP=Jump/Mount  SPACE=Shoot  DOWN=Dismount', {
      fontSize: '6px',
      color: '#DDDDDD',
      stroke: '#000',
      strokeThickness: 1,
    }).setScrollFactor(0).setOrigin(0.5, 0);

    this.mountPrompt = this.add.text(160, 210, 'UP: Ride Dino!', {
      fontSize: '9px',
      color: '#FFFF44',
      stroke: '#000',
      strokeThickness: 2,
    }).setScrollFactor(0).setOrigin(0.5).setVisible(false);
  }

  private refreshHP(): void {
    let s = 'HP: ';
    for (let i = 0; i < 3; i++) s += i < this.hp ? '\u2665 ' : '\u2661 ';
    this.hpDisplay.setText(s);
  }

  private takeDamage(): void {
    if (this.invincible || this.gameOver) return;
    this.hp = Math.max(0, this.hp - 1);
    this.refreshHP();
    this.invincible = true;
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({
      targets: this.isDinoMounted ? this.miniDino : this.player,
      alpha: 0.3,
      duration: 80,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.player.setAlpha(1);
        this.miniDino.setAlpha(1);
        this.invincible = false;
      },
    });
    if (this.hp <= 0) {
      this.gameOver = true;
      this.add.text(160, 100, 'GAME OVER', {
        fontSize: '20px',
        color: '#FF4444',
        stroke: '#000',
        strokeThickness: 4,
      }).setScrollFactor(0).setOrigin(0.5);
      this.time.delayedCall(2000, () => this.scene.restart());
    }
  }

  private fireBullet(x: number, y: number): void {
    if (!this.canShoot) return;
    const bullet = this.bullets.get() as Phaser.Physics.Arcade.Image | null;
    if (!bullet) return;
    bullet.setTexture('bullet');
    bullet.setActive(true).setVisible(true);
    bullet.setPosition(x, y);
    (bullet.body as Phaser.Physics.Arcade.Body).reset(x, y);
    (bullet.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    (bullet.body as Phaser.Physics.Arcade.Body).setVelocity(this.facingRight ? 420 : -420, 0);
    this.canShoot = false;
    this.time.delayedCall(350, () => { this.canShoot = true; });
  }

  private killBullet(bullet: Phaser.Physics.Arcade.Image): void {
    bullet.setActive(false).setVisible(false);
    (bullet.body as Phaser.Physics.Arcade.Body).reset(0, -100);
  }

  update(): void {
    if (this.gameOver) return;

    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = playerBody.blocked.down;

    if (this.isDinoMounted) {
      this.updateMounted();
    } else {
      this.updateOnFoot(onGround);
    }

    this.updateEnemies();
    this.updateFlyingEnemies();
    this.cleanBullets();
    this.checkGoal();
  }

  private updateOnFoot(onGround: boolean): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (this.cursors.left.isDown) {
      body.setVelocityX(-130);
      this.player.setFlipX(true);
      this.facingRight = false;
    } else if (this.cursors.right.isDown) {
      body.setVelocityX(130);
      this.player.setFlipX(false);
      this.facingRight = true;
    } else {
      body.setVelocityX(body.velocity.x * 0.8);
    }

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.fireBullet(
        this.player.x + (this.facingRight ? 10 : -10),
        this.player.y - 4
      );
    }

    // Check near mini dino to mount
    const dist = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      this.miniDino.x, this.miniDino.y
    );
    const nearDino = dist < 32;
    this.mountPrompt.setVisible(nearDino);

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up) && onGround) {
      if (nearDino) {
        this.mount();
      } else {
        body.setVelocityY(-275);
      }
    }
  }

  private mount(): void {
    this.isDinoMounted = true;
    this.player.setVisible(false);
    this.cameras.main.startFollow(this.miniDino, true, 0.12, 0.12);
    this.mountPrompt.setVisible(false);
  }

  private updateMounted(): void {
    const dinoBody = this.miniDino.body as Phaser.Physics.Arcade.Body;
    const onGround = dinoBody.blocked.down;

    if (this.cursors.left.isDown) {
      dinoBody.setVelocityX(-170);
      this.miniDino.setFlipX(true);
      this.facingRight = false;
    } else if (this.cursors.right.isDown) {
      dinoBody.setVelocityX(170);
      this.miniDino.setFlipX(false);
      this.facingRight = true;
    } else {
      dinoBody.setVelocityX(dinoBody.velocity.x * 0.8);
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up) && onGround) {
      dinoBody.setVelocityY(-320);
    }

    // Shoot from dino
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.fireBullet(
        this.miniDino.x + (this.facingRight ? 18 : -18),
        this.miniDino.y - 10
      );
    }

    // Position ghost player on dino (for damage overlap)
    this.player.setPosition(this.miniDino.x, this.miniDino.y - 18);

    // Dismount
    if (Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
      this.dismount();
    }
  }

  private dismount(): void {
    this.isDinoMounted = false;
    this.player.setVisible(true);
    this.player.setPosition(this.miniDino.x - 22, this.miniDino.y);
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  private updateEnemies(): void {
    this.enemies.getChildren().forEach(e => {
      const enemy = e as Phaser.Physics.Arcade.Sprite;
      if (!enemy.active) return;
      const body = enemy.body as Phaser.Physics.Arcade.Body;
      let dir = enemy.getData('dir') as number;
      const speed = enemy.getData('speed') as number;
      if (body.blocked.left || body.blocked.right) {
        dir = -dir;
        enemy.setData('dir', dir);
      }
      body.setVelocityX(dir * speed);
      enemy.setFlipX(dir < 0);
    });
  }

  private updateFlyingEnemies(): void {
    const t = this.time.now / 1000;
    this.flyingEnemies.getChildren().forEach(e => {
      const fe = e as Phaser.Physics.Arcade.Sprite;
      if (!fe.active) return;
      const body = fe.body as Phaser.Physics.Arcade.Body;
      let dir = fe.getData('dir') as number;
      const speed = fe.getData('speed') as number;
      const baseY = fe.getData('baseY') as number;
      const phase = fe.getData('phase') as number;

      // Reverse direction at world edges or if they wander too far from spawn
      if (fe.x < 10 || fe.x > WORLD_W - 10) {
        dir = -dir;
        fe.setData('dir', dir);
      }

      body.setVelocityX(dir * speed);
      fe.setFlipX(dir < 0);

      // Gentle sine-wave bob
      fe.y = baseY + Math.sin(t * 2.5 + phase) * 10;
    });
  }

  private cleanBullets(): void {
    this.bullets.getChildren().forEach(b => {
      const bullet = b as Phaser.Physics.Arcade.Image;
      if (bullet.active && (bullet.x < -20 || bullet.x > WORLD_W + 20)) {
        this.killBullet(bullet);
      }
    });
  }

  private checkGoal(): void {
    const activeX = this.isDinoMounted ? this.miniDino.x : this.player.x;
    const activeY = this.isDinoMounted ? this.miniDino.y : this.player.y;
    if (activeX > 1550 && Math.abs(activeY - 200) < 40) {
      this.scene.start('BossScene', { hp: this.hp });
    }
  }
}
