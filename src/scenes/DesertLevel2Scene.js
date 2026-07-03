import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class DesertLevel2Scene extends BaseLevelScene {
  constructor() { super('DesertLevel2Scene') }

  getLevelNum()  { return 2 }
  getWorldId()   { return 'w2' }
  getWorldNum()  { return 2 }
  getNextScene() { return 'DesertLevel3Scene' }

  getSkyColors() {
    return {
      zenith:  [ [90,130,185],  [145,95,30],   [80,28,12],   [6,3,12]   ],
      mid:     [ [190,165,120], [215,115,28],  [155,42,10],  [10,4,16]  ],
      horizon: [ [228,200,150], [248,158,55],  [215,55,8],   [18,6,20]  ],
      haze:    [ 0xddbb66, 0xff8811, 0x661100 ]
    }
  }

  getOceanColors() {
    return [ [35,100,175], [38,108,158], [145,65,55], [10,8,20] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0xca9e40, groundTop: 0xd8b050, groundDark: 0x986e20,
      flatBase:   0xb88c38, flatDark:  0x886015, grassColor: 0xa88820,
      treeStyle:  'cactus',
      hillColors: [ [188,140,55], [165,100,32], [88,50,16] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1500,r:250},{x:2000,r:280},{x:2600,r:270},{x:3200,r:300},
        {x:3800,r:280},{x:4400,r:310},{x:5000,r:290},{x:5600,r:270},
        {x:6100,r:260},{x:6600,r:240}
      ],
      sharkSpdMin: 58, sharkSpdMax: 108,
      hunterXs: [200, 380, 540, 660],
      hunterIntMin: 65, hunterIntMax: 105,
      hawkInterval: 185,
      whaleXs: [1800, 3000, 4300, 5600, 6500]
    }
  }

  init(data) {
    super.init(data)
    this.sandWindTimer = 0
    this.sandDrops = []
  }

  create() {
    super.create()
    this._initSandstorm()
    this.showLabel('Desert 2 — Sand storm rolling in!')
  }

  _initSandstorm() {
    const W = 800, H = 500
    this.sandGfx = this.add.graphics().setScrollFactor(0).setDepth(24)
    for (let i = 0; i < 90; i++) {
      this.sandDrops.push({
        x: Phaser.Math.Between(0, W),
        y: Phaser.Math.Between(60, H - 80),
        speed: Phaser.Math.FloatBetween(3.5, 8),
        w: Phaser.Math.FloatBetween(4, 14),
        h: Phaser.Math.FloatBetween(1.5, 3.5),
        alpha: Phaser.Math.FloatBetween(0.18, 0.5)
      })
    }
  }

  onLevelUpdate(_time, delta, _p) {
    if (this.gameOver || this.levelComplete) return
    this._updateSandstorm(delta)
  }

  _updateSandstorm(delta) {
    const W = 800, H = 500
    this.sandGfx.clear()
    this.sandDrops.forEach(d => {
      d.x -= d.speed
      d.y += Phaser.Math.FloatBetween(-0.4, 0.4)
      if (d.x < -30) { d.x = W + 30; d.y = Phaser.Math.Between(60, H - 80) }
      this.sandGfx.fillStyle(0xcc9944, d.alpha)
      this.sandGfx.fillEllipse(d.x, d.y, d.w, d.h)
    })

    // Headwind push
    this.sandWindTimer += delta
    if (this.sandWindTimer > 65) {
      this.sandWindTimer = 0
      const pressingRight = this.cursors.right.isDown || this.wasd.D.isDown
      if (!pressingRight) this.player.setVelocityX(this.player.body.velocity.x - 20)
    }
  }
}
