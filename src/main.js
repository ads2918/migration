import Phaser from 'phaser'
import BirdSelectScene from './scenes/BirdSelectScene'
import WorldSelectScene from './scenes/WorldSelectScene'
import LevelSelectScene from './scenes/LevelSelectScene'
import Level1Scene from './scenes/Level1Scene'
import Level2Scene from './scenes/Level2Scene'
import Level3Scene from './scenes/Level3Scene'
import DesertLevel1Scene from './scenes/DesertLevel1Scene'
import DesertLevel2Scene from './scenes/DesertLevel2Scene'
import DesertLevel3Scene from './scenes/DesertLevel3Scene'
import ForestLevel1Scene from './scenes/ForestLevel1Scene'
import ForestLevel2Scene from './scenes/ForestLevel2Scene'
import ForestLevel3Scene from './scenes/ForestLevel3Scene'

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  input: {
    activePointers: 3,
  },
  scene: [
    BirdSelectScene,
    WorldSelectScene,
    LevelSelectScene,
    Level1Scene, Level2Scene, Level3Scene,
    DesertLevel1Scene, DesertLevel2Scene, DesertLevel3Scene,
    ForestLevel1Scene, ForestLevel2Scene, ForestLevel3Scene
  ]
})
