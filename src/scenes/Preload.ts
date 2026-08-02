import Phaser from 'phaser';

export class Preload extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    this.createLoadingBar();
  }

  create(): void {
    this.generateTextures();
    this.scene.start('Game');
  }

  private generateTextures(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // ── PLAYER (16×24) orange stacked building blocks ──
    g.clear();
    // bottom block shadow
    g.fillStyle(0xCC5500);
    g.fillRect(1, 9, 15, 15);
    // bottom block main
    g.fillStyle(0xFF8800);
    g.fillRect(0, 8, 15, 14);
    // bottom block highlight
    g.fillStyle(0xFFAA44);
    g.fillRect(0, 8, 15, 2);
    g.fillRect(0, 8, 2, 14);
    // bottom block top-face (studs area)
    g.fillStyle(0xFF9922);
    g.fillRect(1, 5, 14, 4);
    g.fillStyle(0xFFBB55);
    g.fillRect(1, 5, 14, 1);
    // studs on bottom block
    g.fillStyle(0xFFAA33);
    g.fillRect(2, 3, 4, 3);
    g.fillRect(10, 3, 4, 3);
    g.fillStyle(0xFFCC77);
    g.fillRect(3, 3, 2, 1);
    g.fillRect(11, 3, 2, 1);
    // top block shadow
    g.fillStyle(0xCC5500);
    g.fillRect(5, 1, 8, 9);
    // top block main
    g.fillStyle(0xFF8800);
    g.fillRect(4, 0, 8, 9);
    // top block highlight
    g.fillStyle(0xFFAA44);
    g.fillRect(4, 0, 8, 2);
    g.fillRect(4, 0, 2, 9);
    g.generateTexture('player', 16, 24);

    // ── MINI DINO (32×22) small green rideable dino ──
    g.clear();
    // tail
    g.fillStyle(0x228822);
    g.fillRect(1, 11, 7, 5);
    g.fillStyle(0x44BB44);
    g.fillRect(0, 10, 7, 5);
    g.fillStyle(0x66DD66);
    g.fillRect(0, 10, 6, 2);
    // body shadow
    g.fillStyle(0x228822);
    g.fillRect(7, 7, 19, 13);
    // body main
    g.fillStyle(0x44BB44);
    g.fillRect(6, 6, 18, 12);
    // body highlight
    g.fillStyle(0x66DD66);
    g.fillRect(6, 6, 18, 3);
    g.fillRect(6, 6, 3, 12);
    // belly
    g.fillStyle(0x99EE99);
    g.fillRect(9, 11, 11, 6);
    // neck
    g.fillStyle(0x44BB44);
    g.fillRect(19, 3, 7, 10);
    g.fillStyle(0x66DD66);
    g.fillRect(19, 3, 3, 10);
    // head shadow
    g.fillStyle(0x228822);
    g.fillRect(21, 1, 11, 8);
    // head main
    g.fillStyle(0x44BB44);
    g.fillRect(20, 0, 11, 8);
    g.fillStyle(0x66DD66);
    g.fillRect(20, 0, 11, 2);
    // snout
    g.fillStyle(0x338833);
    g.fillRect(28, 3, 4, 5);
    // eye
    g.fillStyle(0xFFFFFF);
    g.fillRect(23, 1, 3, 3);
    g.fillStyle(0x000000);
    g.fillRect(24, 2, 2, 2);
    g.fillStyle(0xFFFFFF);
    g.fillRect(24, 2, 1, 1);
    // nostril
    g.fillStyle(0x226622);
    g.fillRect(30, 4, 1, 1);
    // back leg
    g.fillStyle(0x228822);
    g.fillRect(9, 17, 5, 5);
    g.fillStyle(0x44BB44);
    g.fillRect(8, 16, 5, 5);
    // front leg
    g.fillStyle(0x228822);
    g.fillRect(19, 16, 5, 6);
    g.fillStyle(0x44BB44);
    g.fillRect(18, 15, 5, 6);
    // saddle
    g.fillStyle(0x6B3A1F);
    g.fillRect(10, 4, 10, 4);
    g.fillStyle(0x9B5A3F);
    g.fillRect(10, 4, 10, 2);
    g.fillStyle(0xC07840);
    g.fillRect(11, 4, 8, 1);
    g.generateTexture('minidino', 32, 22);

    // ── ENEMY (14×18) small horned gremlin ──
    g.clear();
    // horns
    g.fillStyle(0xFF5533);
    g.fillRect(3, 0, 2, 4);
    g.fillRect(9, 0, 2, 4);
    // head shadow
    g.fillStyle(0x771144);
    g.fillRect(3, 3, 9, 7);
    // head main
    g.fillStyle(0x993366);
    g.fillRect(2, 2, 9, 7);
    // head highlight
    g.fillStyle(0xBB4488);
    g.fillRect(2, 2, 9, 2);
    g.fillRect(2, 2, 2, 7);
    // eyes
    g.fillStyle(0xFFFF00);
    g.fillRect(4, 3, 2, 2);
    g.fillRect(8, 3, 2, 2);
    g.fillStyle(0x000000);
    g.fillRect(5, 4, 1, 1);
    g.fillRect(9, 4, 1, 1);
    // mouth
    g.fillStyle(0x440022);
    g.fillRect(4, 6, 5, 1);
    g.fillStyle(0xFFEEDD);
    g.fillRect(5, 6, 1, 1);
    g.fillRect(7, 6, 1, 1);
    // body shadow
    g.fillStyle(0x771144);
    g.fillRect(2, 8, 10, 8);
    // body main
    g.fillStyle(0x993366);
    g.fillRect(1, 7, 10, 8);
    g.fillStyle(0xBB4488);
    g.fillRect(1, 7, 10, 2);
    g.fillRect(1, 7, 2, 8);
    // legs
    g.fillStyle(0x771144);
    g.fillRect(3, 14, 3, 4);
    g.fillRect(8, 14, 3, 4);
    // feet
    g.fillStyle(0x993366);
    g.fillRect(2, 16, 4, 2);
    g.fillRect(7, 16, 4, 2);
    g.generateTexture('enemy', 14, 18);

    // ── FLYING ENEMY (20×12) purple bat ──
    g.clear();
    // left wing
    g.fillStyle(0x553388);
    g.fillRect(0, 3, 6, 5);
    g.fillStyle(0x7755AA);
    g.fillRect(1, 2, 5, 6);
    g.fillStyle(0x9977CC);
    g.fillRect(1, 2, 2, 2);
    // right wing
    g.fillStyle(0x553388);
    g.fillRect(14, 3, 6, 5);
    g.fillStyle(0x7755AA);
    g.fillRect(14, 2, 5, 6);
    g.fillStyle(0x9977CC);
    g.fillRect(17, 2, 2, 2);
    // body
    g.fillStyle(0x442266);
    g.fillRect(7, 2, 6, 9);
    g.fillStyle(0x6644AA);
    g.fillRect(6, 1, 8, 9);
    g.fillStyle(0x9977CC);
    g.fillRect(6, 1, 3, 2);
    // ears
    g.fillStyle(0x7755AA);
    g.fillRect(7, 0, 2, 3);
    g.fillRect(11, 0, 2, 3);
    // eyes
    g.fillStyle(0xFF2200);
    g.fillRect(7, 3, 2, 2);
    g.fillRect(11, 3, 2, 2);
    g.fillStyle(0xFF6644);
    g.fillRect(7, 3, 1, 1);
    g.fillRect(11, 3, 1, 1);
    g.generateTexture('flyenemy', 20, 12);

    // ── BULLET (6×4) yellow projectile ──
    g.clear();
    g.fillStyle(0xFFFF00);
    g.fillRect(0, 1, 6, 2);
    g.fillStyle(0xFFFF88);
    g.fillRect(0, 1, 3, 1);
    g.fillStyle(0xFFAA00);
    g.fillRect(4, 1, 2, 2);
    g.generateTexture('bullet', 6, 4);

    // ── GROUND TILE (16×16) ──
    g.clear();
    g.fillStyle(0x7A5230);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x4A9A2A);
    g.fillRect(0, 0, 16, 5);
    g.fillStyle(0x5DBB33);
    g.fillRect(0, 0, 16, 3);
    g.fillStyle(0x3A7A1A);
    g.fillRect(0, 3, 16, 2);
    g.fillStyle(0x9B6A40);
    g.fillRect(0, 5, 16, 2);
    g.fillRect(0, 11, 16, 1);
    g.generateTexture('ground', 16, 16);

    // ── PLATFORM TILE (16×8) ──
    g.clear();
    g.fillStyle(0xAA7733);
    g.fillRect(0, 0, 16, 8);
    g.fillStyle(0xDDAA55);
    g.fillRect(0, 0, 16, 2);
    g.fillStyle(0xCC9944);
    g.fillRect(0, 2, 16, 4);
    g.fillStyle(0x886622);
    g.fillRect(0, 6, 16, 2);
    g.fillStyle(0xBB8833);
    g.fillRect(0, 0, 1, 8);
    g.fillRect(8, 0, 1, 8);
    g.generateTexture('platform', 16, 8);

    // ── GOAL FLAG (16×28) ──
    g.clear();
    g.fillStyle(0xAAAAAA);
    g.fillRect(6, 0, 3, 28);
    g.fillStyle(0xFF3333);
    g.fillRect(9, 0, 8, 7);
    g.fillStyle(0xFF6666);
    g.fillRect(9, 0, 8, 3);
    g.fillStyle(0xCC1111);
    g.fillRect(9, 4, 8, 3);
    g.generateTexture('goal', 17, 28);

    // ── BOSS (96×80) huge green dinosaur ──
    // tail
    g.clear();
    g.fillStyle(0x225522);
    g.fillRect(1, 31, 19, 21);
    g.fillStyle(0x338833);
    g.fillRect(0, 30, 18, 20);
    g.fillStyle(0x44AA44);
    g.fillRect(0, 30, 18, 4);
    // body shadow
    g.fillStyle(0x225522);
    g.fillRect(15, 19, 57, 43);
    // body main
    g.fillStyle(0x338833);
    g.fillRect(14, 18, 56, 42);
    g.fillStyle(0x44AA44);
    g.fillRect(14, 18, 56, 6);
    g.fillRect(14, 18, 6, 42);
    // belly
    g.fillStyle(0x88CC88);
    g.fillRect(22, 27, 36, 26);
    g.fillStyle(0xAADDAA);
    g.fillRect(24, 29, 32, 8);
    // back spines
    g.fillStyle(0x55BB55);
    g.fillRect(20, 13, 5, 7);
    g.fillRect(30, 10, 5, 10);
    g.fillRect(40, 8, 5, 12);
    g.fillRect(50, 10, 5, 10);
    g.fillStyle(0x77DD77);
    g.fillRect(21, 13, 2, 4);
    g.fillRect(31, 10, 2, 4);
    g.fillRect(41, 8, 2, 4);
    g.fillRect(51, 10, 2, 4);
    // left foot (HITTABLE)
    g.fillStyle(0x225522);
    g.fillRect(17, 59, 21, 21);
    g.fillStyle(0x338833);
    g.fillRect(16, 58, 20, 20);
    g.fillStyle(0x44AA44);
    g.fillRect(16, 58, 20, 4);
    // left toes
    g.fillStyle(0x225522);
    g.fillRect(14, 75, 6, 5);
    g.fillRect(21, 76, 5, 4);
    g.fillRect(27, 75, 5, 5);
    g.fillStyle(0x334433);
    g.fillRect(15, 76, 4, 2);
    g.fillRect(22, 77, 3, 1);
    g.fillRect(28, 76, 3, 2);
    // right foot (HITTABLE)
    g.fillStyle(0x225522);
    g.fillRect(53, 59, 21, 21);
    g.fillStyle(0x338833);
    g.fillRect(52, 58, 20, 20);
    g.fillStyle(0x44AA44);
    g.fillRect(52, 58, 20, 4);
    // right toes
    g.fillStyle(0x225522);
    g.fillRect(50, 75, 6, 5);
    g.fillRect(57, 76, 5, 4);
    g.fillRect(63, 75, 5, 5);
    g.fillStyle(0x334433);
    g.fillRect(51, 76, 4, 2);
    g.fillRect(58, 77, 3, 1);
    g.fillRect(64, 76, 3, 2);
    // neck shadow
    g.fillStyle(0x225522);
    g.fillRect(54, 5, 18, 22);
    // neck main
    g.fillStyle(0x338833);
    g.fillRect(52, 4, 18, 22);
    g.fillStyle(0x44AA44);
    g.fillRect(52, 4, 6, 22);
    // head shadow
    g.fillStyle(0x225522);
    g.fillRect(58, 1, 38, 21);
    // head main
    g.fillStyle(0x338833);
    g.fillRect(56, 0, 38, 21);
    g.fillStyle(0x44AA44);
    g.fillRect(56, 0, 38, 4);
    // snout
    g.fillStyle(0x2A6A2A);
    g.fillRect(82, 8, 12, 13);
    g.fillStyle(0x338833);
    g.fillRect(80, 7, 14, 14);
    // nostrils
    g.fillStyle(0x225522);
    g.fillRect(82, 8, 4, 3);
    g.fillRect(89, 8, 4, 3);
    // teeth
    g.fillStyle(0xFFFFCC);
    g.fillRect(80, 19, 4, 5);
    g.fillRect(86, 20, 3, 4);
    g.fillRect(91, 19, 4, 5);
    // eye white
    g.fillStyle(0xFFFFFF);
    g.fillRect(62, 2, 10, 10);
    // iris
    g.fillStyle(0xFFCC00);
    g.fillRect(63, 3, 8, 8);
    // pupil
    g.fillStyle(0x000000);
    g.fillRect(65, 5, 4, 4);
    // highlight
    g.fillStyle(0xFFFFFF);
    g.fillRect(67, 5, 1, 1);
    // eyebrow
    g.fillStyle(0x225522);
    g.fillRect(61, 1, 12, 2);
    // small arms
    g.fillStyle(0x225522);
    g.fillRect(62, 29, 13, 11);
    g.fillStyle(0x338833);
    g.fillRect(60, 28, 13, 11);
    g.fillStyle(0x44AA44);
    g.fillRect(60, 28, 5, 11);
    g.fillStyle(0x334433);
    g.fillRect(60, 37, 3, 3);
    g.fillRect(65, 38, 3, 2);
    g.generateTexture('boss', 96, 80);

    // ── SHOCKWAVE (48×6) boss stomp shockwave ──
    g.clear();
    g.fillStyle(0xFFFF44);
    g.fillRect(0, 3, 48, 3);
    g.fillStyle(0xFFAA00);
    g.fillRect(0, 4, 48, 2);
    g.fillStyle(0xFFFFAA);
    g.fillRect(0, 3, 48, 1);
    g.generateTexture('shockwave', 48, 6);

    g.destroy();
  }

  private createLoadingBar(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;
    const barBg = this.add.rectangle(cx, cy, 200, 16, 0x444466);
    const bar = this.add.rectangle(barBg.x - 100, cy, 0, 12, 0x88aaff);
    bar.setOrigin(0, 0.5);
    this.add.text(cx, cy - 20, 'SUPER BATTLES', {
      fontSize: '12px',
      color: '#FFFF44',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.load.on('progress', (progress: number) => {
      bar.width = 196 * progress;
    });
  }
}
