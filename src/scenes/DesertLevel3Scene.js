import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class DesertLevel3Scene extends BaseLevelScene {
  constructor() { super('DesertLevel3Scene') }

  getLevelNum()  { return 3 }
  getWorldId()   { return 'w2' }
  getWorldNum()  { return 2 }
  getNextScene() { return null }  // Last level of World 2

  getSkyColors() {
    return {
      zenith:  [ [70,105,165],  [155,90,20],   [88,30,10],   [5,2,10]   ],
      mid:     [ [180,150,100], [218,108,18],  [162,45,8],   [8,3,14]   ],
      horizon: [ [225,190,130], [250,148,38],  [220,50,5],   [16,5,18]  ],
      haze:    [ 0xddaa44, 0xff7700, 0x771100 ]
    }
  }

  getOceanColors() {
    return [ [32,95,168], [35,102,150], [140,60,50], [8,6,18] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0xcc9c38, groundTop: 0xdaac48, groundDark: 0x966818,
      flatBase:   0xb88830, flatDark:  0x845810, grassColor: 0xa08018,
      treeStyle:  'cactus',
      hillColors: [ [190,135,45], [168,95,25], [84,45,12] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1400,r:260},{x:1900,r:290},{x:2500,r:270},{x:3100,r:310},
        {x:3700,r:290},{x:4300,r:320},{x:4900,r:300},{x:5500,r:280},
        {x:6000,r:270},{x:6500,r:250},{x:7000,r:230}
      ],
      sharkSpdMin: 68, sharkSpdMax: 120,
      hunterXs: [170, 320, 480, 630],
      hunterIntMin: 55, hunterIntMax: 88,
      hawkInterval: 155,
      whaleXs: [1700, 2900, 4100, 5400, 6300, 7000]
    }
  }

  init(data) {
    super.init(data)
    this.sandWindTimer = 0
    this.sandDrops = []
    this.blurOverlayAlpha = 0
  }

  create() {
    super.create()
    this._initSandstorm()
    this.blurOverlay = this.add.rectangle(400, 250, 800, 500, 0xbb8833, 0)
      .setScrollFactor(0).setDepth(25)
    this.showLabel('Desert 3 — Blinding tempest!')
  }

  _initSandstorm() {
    const W = 800, H = 500
    this.sandGfx = this.add.graphics().setScrollFactor(0).setDepth(24)
    for (let i = 0; i < 150; i++) {
      this.sandDrops.push({
        x: Phaser.Math.Between(0, W),
        y: Phaser.Math.Between(40, H - 60),
        speed: Phaser.Math.FloatBetween(5, 12),
        w: Phaser.Math.FloatBetween(6, 20),
        h: Phaser.Math.FloatBetween(2, 5),
        alpha: Phaser.Math.FloatBetween(0.22, 0.62)
      })
    }
  }

  onLevelUpdate(time, delta, p) {
    if (this.gameOver || this.levelComplete) return
    this._updateSandstorm(delta, p)
  }

  _updateSandstorm(delta, p) {
    const W = 800, H = 500
    this.sandGfx.clear()
    this.sandDrops.forEach(d => {
      d.x -= d.speed
      d.y += Phaser.Math.FloatBetween(-0.8, 0.8)
      if (d.x < -40) { d.x = W + 40; d.y = Phaser.Math.Between(40, H - 60) }
      this.sandGfx.fillStyle(0xcc9944, d.alpha)
      this.sandGfx.fillEllipse(d.x, d.y, d.w, d.h)
    })

    // Pulsing visibility reduction
    const blurTarget = 0.12 + Math.sin(Date.now() * 0.0008) * 0.06
    this.blurOverlayAlpha += (blurTarget - this.blurOverlayAlpha) * 0.04
    this.blurOverlay.setAlpha(this.blurOverlayAlpha)

    // Strong headwind
    this.sandWindTimer += delta
    if (this.sandWindTimer > 55) {
      this.sandWindTimer = 0
      const pressingRight = this.cursors.right.isDown || this.wasd.D.isDown
      if (!pressingRight) this.player.setVelocityX(this.player.body.velocity.x - 30)
    }
  }
}
