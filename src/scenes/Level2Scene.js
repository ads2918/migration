import BaseLevelScene from './BaseLevelScene.js'

export default class Level2Scene extends BaseLevelScene {
  constructor() { super('Level2Scene') }

  getLevelNum()  { return 2 }
  getWorldId()   { return 'w1' }
  getWorldNum()  { return 1 }
  getNextScene() { return 'Level3Scene' }

  // Warm amber dawn → fiery orange-red sunset → deep violet night
  getSkyColors() {
    return {
      zenith:  [ [20,12,72],    [38,18,90],   [58,16,78],  [5,3,22]   ],
      mid:     [ [80,48,155],   [175,85,48],  [200,55,28], [8,5,28]   ],
      horizon: [ [195,138,78],  [228,158,52], [255,75,10], [16,8,38]  ],
      haze:    [ 0xddbb77, 0xff9933, 0x441133 ]
    }
  }

  getOceanColors() {
    // Deeper teal-blue → darker during sunset → near-black at night
    return [ [18,96,195], [22,108,178], [145,62,88], [10,10,28] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x6a4820, groundTop: 0x8a6030, groundDark: 0x4a3010,
      flatBase:   0x5a4018, flatDark:  0x3a2808, grassColor: 0x886622,
      treeStyle:  'autumn',
      hillColors: [ [82,62,32], [105,52,22], [38,22,32] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1600,r:240},{x:2200,r:280},{x:2900,r:260},{x:3600,r:300},
        {x:4300,r:280},{x:5000,r:300},{x:5700,r:260},{x:6300,r:240},{x:6800,r:220}
      ],
      sharkSpdMin: 48, sharkSpdMax: 92,
      hunterXs: [240, 420, 600],
      hunterIntMin: 72, hunterIntMax: 118,
      hawkInterval: 215,
      whaleXs: [1900, 3200, 4500, 5800, 6600]
    }
  }

  init(data) {
    super.init(data)
    this.windAccum = 0
  }

  // Mild headwind — player must actively fly forward or drifts back
  onLevelUpdate(_time, delta, _p) {
    if (this.gameOver || this.levelComplete) return
    this.windAccum += delta
    if (this.windAccum > 80) {
      this.windAccum = 0
      const vx = this.player.body.velocity.x
      // Apply gentle backward push only when not pressing right
      const pressingRight = this.cursors.right.isDown || this.wasd.D.isDown
      if (!pressingRight && vx <= 0) {
        this.player.setVelocityX(vx - 18)
      }
    }
  }
}
