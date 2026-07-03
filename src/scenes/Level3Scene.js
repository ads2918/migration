import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class Level3Scene extends BaseLevelScene {
  constructor() { super('Level3Scene') }

  getLevelNum()  { return 3 }
  getWorldId()   { return 'w1' }
  getWorldNum()  { return 1 }
  getNextScene() { return null }  // Last level of World 1

  // Dark storm sky throughout — no bright day phase
  getSkyColors() {
    return {
      zenith:  [ [18,16,34],  [16,13,28],  [11,9,22],   [4,3,14]   ],
      mid:     [ [32,28,52],  [28,22,46],  [18,13,36],  [7,5,20]   ],
      horizon: [ [52,46,72],  [46,38,62],  [28,18,48],  [10,6,24]  ],
      haze:    [ 0x334455, 0x443355, 0x221133 ]
    }
  }

  getOceanColors() {
    // Dark grey-green stormy sea
    return [ [28,62,78], [24,52,68], [55,38,58], [7,7,20] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x2e2a22, groundTop: 0x3e3628, groundDark: 0x1e1a14,
      flatBase:   0x282418, flatDark:  0x181410, grassColor: 0x3a3020,
      treeStyle:  'dead',
      hillColors: [ [38,34,42], [32,28,38], [20,16,28] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1500,r:260},{x:2000,r:280},{x:2600,r:260},{x:3200,r:280},
        {x:3800,r:300},{x:4400,r:280},{x:5000,r:300},{x:5600,r:260},
        {x:6100,r:280},{x:6600,r:260},{x:7000,r:220}
      ],
      sharkSpdMin: 62, sharkSpdMax: 115,
      hunterXs: [180, 340, 500, 640],
      hunterIntMin: 55, hunterIntMax: 90,
      hawkInterval: 150,
      whaleXs: [1800, 3000, 4200, 5500, 6400, 7000]
    }
  }

  init(data) {
    super.init(data)
    this.windTimer      = 0
    this.gustActive     = false
    this.gustTimer      = 0
    this.lightningTimer = Phaser.Math.Between(500, 900)
    this.rainParticles  = []
  }

  create() {
    super.create()
    this.initRain()
    // Storm cloud overlay — dark rolling clouds drawn over everything
    this.stormGfx = this.add.graphics().setScrollFactor(0).setDepth(5)
    this.showLabel('Level 3 — Storm Front! Survive the tempest!')
  }

  initRain() {
    // Pre-allocate rain lines as a graphics object redrawn each frame
    this.rainGfx = this.add.graphics().setScrollFactor(0).setDepth(25)
    this.rainDrops = []
    for (let i = 0; i < 120; i++) {
      this.rainDrops.push({
        x: Phaser.Math.Between(0, 800),
        y: Phaser.Math.Between(0, 500),
        speed: Phaser.Math.FloatBetween(6, 12),
        len:   Phaser.Math.Between(8, 18)
      })
    }
  }

  onLevelUpdate(time, delta, p) {
    if (this.gameOver || this.levelComplete) return
    this.updateRain()
    this.updateStormClouds(time)
    this.updateWindGusts(delta)
    this.updateLightning(delta)
  }

  updateRain() {
    const W = 800, H = 500
    this.rainGfx.clear()
    this.rainGfx.lineStyle(1, 0x8899bb, 0.35)
    this.rainDrops.forEach(d => {
      d.y += d.speed
      d.x -= d.speed * 0.3
      if (d.y > H) { d.y = Phaser.Math.Between(-20, 0); d.x = Phaser.Math.Between(0, W) }
      if (d.x < 0) d.x += W
      this.rainGfx.beginPath()
      this.rainGfx.moveTo(d.x, d.y)
      this.rainGfx.lineTo(d.x - d.len * 0.3, d.y + d.len)
      this.rainGfx.strokePath()
    })
  }

  updateStormClouds(time) {
    const W = 800
    const g = this.stormGfx
    g.clear()
    // Rolling dark cloud bands across the top of the screen
    const offset = (time * 0.012) % 400
    ;[0, 400].forEach(base => {
      const bx = base - offset
      g.fillStyle(0x111122, 0.28)
      g.fillEllipse(bx + 80,  28, 260, 55)
      g.fillEllipse(bx + 310, 20, 220, 48)
      g.fillEllipse(bx + 160, 38, 180, 40)
      g.fillStyle(0x0a0a18, 0.18)
      g.fillEllipse(bx + 50,  42, 160, 36)
      g.fillEllipse(bx + 280, 35, 190, 32)
    })
  }

  updateWindGusts(delta) {
    this.windTimer += delta
    if (!this.gustActive) {
      if (this.windTimer > Phaser.Math.Between(280, 500)) {
        this.windTimer  = 0
        this.gustActive = true
        this.gustTimer  = 0
      }
    } else {
      this.gustTimer += delta
      // Strong gust: push player backward and slightly randomly
      this.player.setVelocityX(this.player.body.velocity.x - 55)
      this.player.setVelocityY(this.player.body.velocity.y + Phaser.Math.Between(-20, 20))
      if (this.gustTimer > 180) {
        this.gustActive = false
        this.windTimer  = 0
      }
    }
  }

  updateLightning(delta) {
    this.lightningTimer -= delta
    if (this.lightningTimer > 0) return

    // Flash and shake
    this.cameras.main.flash(120, 220, 225, 255, false)
    this.cameras.main.shake(180, 0.008)

    // Draw lightning bolt
    const W = 800, H = 500
    const lx = Phaser.Math.Between(100, 700)
    const bolt = this.add.graphics().setScrollFactor(0).setDepth(26)
    bolt.lineStyle(2.5, 0xddeeff, 0.9)
    bolt.beginPath()
    bolt.moveTo(lx, 0)
    bolt.lineTo(lx + 15, H * 0.28)
    bolt.lineTo(lx - 8,  H * 0.28)
    bolt.lineTo(lx + 20, H * 0.55)
    bolt.lineTo(lx + 5,  H * 0.55)
    bolt.lineTo(lx + 22, H * 0.8)
    bolt.strokePath()
    // Glow
    bolt.lineStyle(8, 0x88aaff, 0.12)
    bolt.beginPath()
    bolt.moveTo(lx, 0)
    bolt.lineTo(lx + 15, H * 0.28)
    bolt.lineTo(lx + 20, H * 0.55)
    bolt.lineTo(lx + 22, H * 0.8)
    bolt.strokePath()

    this.tweens.add({ targets: bolt, alpha: 0, duration: 220, onComplete: () => bolt.destroy() })
    this.lightningTimer = Phaser.Math.Between(380, 780)
  }
}
