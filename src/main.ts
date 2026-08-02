import Phaser from 'phaser';
import { Boot } from './scenes/Boot';
import { Preload } from './scenes/Preload';
import { Game } from './scenes/Game';
import { BossScene } from './scenes/BossScene';

export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 240;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#3377CC',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 420 },
      debug: import.meta.env.DEV,
    },
  },
  scene: [Boot, Preload, Game, BossScene],
};

new Phaser.Game(config);
