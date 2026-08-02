import Phaser from 'phaser';

// Boss sprite is 96×80, centered at (220, 176) with origin (0.5, 0.5)
// Sprite top-left in world: (172, 136)
// Left foot pixel region (in sprite): x=16-36, y=58-80 → world x=188-208, y=194-216
// Right foot pixel region (in sprite): x=52-72, y=58-80 → world x=224-244, y=194-216
const BOSS_X = 220;
const BOSS_Y = 176;
const LEFT_FOOT_OFFSET_X = -32;
const RIGHT_FOOT_OFFSET_X = 14;
const FOOT_Y_OFFSET = 29;
const FOOT_W = 22;
const FOOT_H = 24;

export class BossScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private boss!: Phaser.GameObjects.Image;
  private leftFoot!: Phaser.Physics.Arcade.Image;
  private rightFoot!: Phaser.Physics.Arcade.Image;
  private bullets!: Phaser.Physics.Arcade.Group;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private hp = 3;
  private hitsOnBoss = 0;
  private facingRight = true;
  private canShoot = true;
  private gameOver = false;
  private bossMoveTween!: Phaser.Tweens.Tween;
  private hpDisplay!: Phaser.GameObjects.Text;
  private bossHpDisplay!: Phaser.GameObjects.Text;

  // stomp
  private stompWarning!: Phaser.GameObjects.Rectangle;
  private shockwaves!: Phaser.Physics.Arcade.Group;
  private stompTimer!: Phaser.Time.TimerEvent;

  constructor() {
    super('BossScene');
  }

  init(data: { hp?: number }): void {
    this.hp = data.hp ?? 3;
  }

  create(): void {
    this.hitsOnBoss = 0;
    this.facingRight = true;
    this.canShoot = true;
    this.gameOver = false;

    // Background – dark cavern
    this.add.rectangle(160, 120, 320, 240, 0x111A22);
    // Some rock texture bands
    for (let i = 0; i < 6; i++) {
      this.add.rectangle(160, 30 + i * 36, 320, 2, 0x223344, 0.4);
    }
    // Torches
    this.add.rectangle(20, 195, 6, 18, 0x884422);
    this.add.ellipse(20, 183, 12, 14, 0xFF8800);
    this.add.ellipse(20, 181, 8, 8, 0xFFFF44);
    this.add.rectangle(300, 195, 6, 18, 0x884422);
    this.add.ellipse(300, 183, 12, 14, 0xFF8800);
    this.add.ellipse(300, 181, 8, 8, 0xFFFF44);

    // Ground
    this.ground = this.physics.add.staticGroup();
    for (let x = 0; x < 320; x += 16) {
      const t1 = this.ground.create(x + 8, 224, 'ground') as Phaser.Physics.Arcade.Image;
      t1.refreshBody();
      const t2 = this.ground.create(x + 8, 240, 'ground') as Phaser.Physics.Arcade.Image;
      t2.refreshBody();
    }

    // Platforms for the player to get better shooting angles
    this.platforms = this.physics.add.staticGroup();
    const platTiles: [number, number, number][] = [
      [8, 188, 4],
      [8, 162, 3],
      [72, 168, 3],
    ];
    for (const [px, py, n] of platTiles) {
      for (let i = 0; i < n; i++) {
        const t = this.platforms.create(px + i * 16 + 8, py, 'platform') as Phaser.Physics.Arcade.Image;
        t.refreshBody();
      }
    }

    // Player starts on left
    this.player = this.physics.add.sprite(24, 195, 'player');
    this.player.setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(14, 22);
    (this.player.body as Phaser.Physics.Arcade.Body).setOffset(1, 1);

    // Boss (static image – movement via tween on the Image)
    this.boss = this.add.image(BOSS_X, BOSS_Y, 'boss');

    // Foot hitboxes (invisible triggers)
    this.leftFoot = this.physics.add.image(
      BOSS_X + LEFT_FOOT_OFFSET_X,
      BOSS_Y + FOOT_Y_OFFSET,
      'bullet'
    ).setAlpha(0.001);
    const lBody = this.leftFoot.body as Phaser.Physics.Arcade.Body;
    lBody.setSize(FOOT_W, FOOT_H);
    lBody.allowGravity = false;
    lBody.immovable = true;

    this.rightFoot = this.physics.add.image(
      BOSS_X + RIGHT_FOOT_OFFSET_X,
      BOSS_Y + FOOT_Y_OFFSET,
      'bullet'
    ).setAlpha(0.001);
    const rBody = this.rightFoot.body as Phaser.Physics.Arcade.Body;
    rBody.setSize(FOOT_W, FOOT_H);
    rBody.allowGravity = false;
    rBody.immovable = true;

    // Bullets
    this.bullets = this.physics.add.group({ maxSize: 6 });

    // Shockwaves
    this.shockwaves = this.physics.add.group({ maxSize: 3 });

    // Colliders
    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.player, this.platforms);

    // Bullet hits feet
    this.physics.add.overlap(this.bullets, this.leftFoot, (bullet) => {
      this.hitFoot(bullet as Phaser.Physics.Arcade.Image, 'left');
    });
    this.physics.add.overlap(this.bullets, this.rightFoot, (bullet) => {
      this.hitFoot(bullet as Phaser.Physics.Arcade.Image, 'right');
    });

    // Shockwave hits player
    this.physics.add.overlap(this.player, this.shockwaves, () => {
      this.takeDamage();
    });

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Boss sway tween
    this.bossMoveTween = this.tweens.add({
      targets: this.boss,
      x: BOSS_X + 18,
      duration: 1800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    // Stomp every 3s
    this.stompTimer = this.time.addEvent({
      delay: 3200,
      callback: this.doStomp,
      callbackScope: this,
      loop: true,
    });

    // Stomp warning rect (hidden until stomp)
    this.stompWarning = this.add.rectangle(0, 218, 320, 4, 0xFF4444, 0)
      .setOrigin(0, 0.5);

    // HUD
    this.hpDisplay = this.add.text(8, 8, '', {
      fontSize: '10px',
      color: '#FFFFFF',
      stroke: '#000',
      strokeThickness: 3,
    });
    this.refreshHP();

    this.bossHpDisplay = this.add.text(160, 8, '', {
      fontSize: '10px',
      color: '#FF4444',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0);
    this.refreshBossHP();

    this.add.text(160, 20, 'BOSS FIGHT!  Shoot the feet 3 times!', {
      fontSize: '7px',
      color: '#FFAA44',
      stroke: '#000',
      strokeThickness: 1,
    }).setOrigin(0.5, 0);

    // Dramatic entrance
    this.cameras.main.flash(400, 255, 50, 50);
    this.cameras.main.shake(300, 0.008);
  }

  private refreshHP(): void {
    let s = 'HP: ';
    for (let i = 0; i < 3; i++) s += i < this.hp ? '\u2665 ' : '\u2661 ';
    this.hpDisplay.setText(s);
  }

  private refreshBossHP(): void {
    const rem = 3 - this.hitsOnBoss;
    let s = 'BOSS: ';
    for (let i = 0; i < 3; i++) s += i < rem ? '\u25A0 ' : '\u25A1 ';
    this.bossHpDisplay.setText(s);
  }

  private doStomp(): void {
    if (this.gameOver) return;
    // Warning flash
    this.tweens.add({
      targets: this.stompWarning,
      alpha: 0.7,
      duration: 300,
      yoyo: true,
      onComplete: () => this.launchShockwave(),
    });
    // Boss stomp animation
    this.tweens.add({
      targets: this.boss,
      y: BOSS_Y + 8,
      duration: 300,
      ease: 'Bounce.easeOut',
      yoyo: true,
    });
    this.cameras.main.shake(200, 0.006);
  }

  private launchShockwave(): void {
    if (this.gameOver) return;
    const sw = this.shockwaves.get() as Phaser.Physics.Arcade.Image | null;
    if (!sw) return;
    sw.setTexture('shockwave');
    sw.setActive(true).setVisible(true);
    // Shockwave travels left from boss
    sw.setPosition(this.boss.x - 20, 216);
    (sw.body as Phaser.Physics.Arcade.Body).reset(this.boss.x - 20, 216);
    (sw.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    (sw.body as Phaser.Physics.Arcade.Body).setVelocity(-180, 0);
    (sw.body as Phaser.Physics.Arcade.Body).setSize(48, 6);
  }

  private hitFoot(bullet: Phaser.Physics.Arcade.Image, side: 'left' | 'right'): void {
    if (this.gameOver) return;
    this.killBullet(bullet);
    this.hitsOnBoss++;
    this.refreshBossHP();

    // Flash hit area
    const fx = side === 'left'
      ? this.boss.x + LEFT_FOOT_OFFSET_X
      : this.boss.x + RIGHT_FOOT_OFFSET_X;
    const fy = this.boss.y + FOOT_Y_OFFSET;
    const flash = this.add.rectangle(fx, fy, FOOT_W + 4, FOOT_H + 4, 0xFFFFFF);
    this.time.delayedCall(140, () => flash.destroy());

    // Hit text
    const hitTxt = this.add.text(fx, fy - 10, 'HIT!', {
      fontSize: '10px',
      color: '#FFFF00',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5);
    this.tweens.add({
      targets: hitTxt,
      y: hitTxt.y - 22,
      alpha: 0,
      duration: 700,
      onComplete: () => hitTxt.destroy(),
    });

    // Boss flash red
    this.tweens.add({
      targets: this.boss,
      alpha: 0.4,
      duration: 80,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.boss.setAlpha(1),
    });

    this.cameras.main.shake(250, 0.009);

    if (this.hitsOnBoss >= 3) {
      this.winGame();
    }
  }

  private winGame(): void {
    this.gameOver = true;
    this.stompTimer.remove();
    this.bossMoveTween.stop();
    this.cameras.main.shake(500, 0.015);

    this.tweens.add({
      targets: this.boss,
      scaleY: 0.05,
      scaleX: 1.3,
      y: BOSS_Y + 35,
      duration: 600,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.boss.destroy();
        this.cameras.main.flash(600, 255, 220, 0);

        this.add.text(160, 80, 'YOU WIN!', {
          fontSize: '24px',
          color: '#FFFF44',
          stroke: '#000',
          strokeThickness: 5,
        }).setOrigin(0.5);

        this.add.text(160, 112, 'SUPER BATTLES', {
          fontSize: '14px',
          color: '#FF8844',
          stroke: '#000',
          strokeThickness: 3,
        }).setOrigin(0.5);

        this.add.text(160, 130, 'COMPLETE!', {
          fontSize: '14px',
          color: '#FF8844',
          stroke: '#000',
          strokeThickness: 3,
        }).setOrigin(0.5);

        this.add.text(160, 158, 'Thanks for playing, Wyatt!', {
          fontSize: '9px',
          color: '#FFFFFF',
          stroke: '#000',
          strokeThickness: 2,
        }).setOrigin(0.5);

        this.time.delayedCall(5000, () => this.scene.start('Game'));
      },
    });
  }

  private takeDamage(): void {
    if (this.gameOver) return;
    this.hp = Math.max(0, this.hp - 1);
    this.refreshHP();
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 80,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.player.setAlpha(1),
    });
    if (this.hp <= 0) {
      this.gameOver = true;
      this.add.text(160, 110, 'GAME OVER', {
        fontSize: '20px',
        color: '#FF4444',
        stroke: '#000',
        strokeThickness: 4,
      }).setOrigin(0.5);
      this.time.delayedCall(2000, () => this.scene.start('Game'));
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
    (bullet.body as Phaser.Physics.Arcade.Body).reset(0, -200);
  }

  update(): void {
    if (this.gameOver) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down;

    // Movement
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

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up) && onGround) {
      body.setVelocityY(-275);
    }

    // Shoot
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.fireBullet(
        this.player.x + (this.facingRight ? 10 : -10),
        this.player.y - 4
      );
    }

    // Move foot hitboxes with boss
    const bx = this.boss.x;
    const by = this.boss.y;
    (this.leftFoot.body as Phaser.Physics.Arcade.Body).reset(bx + LEFT_FOOT_OFFSET_X, by + FOOT_Y_OFFSET);
    this.leftFoot.setPosition(bx + LEFT_FOOT_OFFSET_X, by + FOOT_Y_OFFSET);
    (this.rightFoot.body as Phaser.Physics.Arcade.Body).reset(bx + RIGHT_FOOT_OFFSET_X, by + FOOT_Y_OFFSET);
    this.rightFoot.setPosition(bx + RIGHT_FOOT_OFFSET_X, by + FOOT_Y_OFFSET);

    // Clean bullets
    this.bullets.getChildren().forEach(b => {
      const bullet = b as Phaser.Physics.Arcade.Image;
      if (bullet.active && (bullet.x > 330 || bullet.x < -10)) {
        this.killBullet(bullet);
      }
    });

    // Clean shockwaves
    this.shockwaves.getChildren().forEach(s => {
      const sw = s as Phaser.Physics.Arcade.Image;
      if (sw.active && sw.x < -60) {
        sw.setActive(false).setVisible(false);
        (sw.body as Phaser.Physics.Arcade.Body).reset(0, -200);
      }
    });
  }
}
