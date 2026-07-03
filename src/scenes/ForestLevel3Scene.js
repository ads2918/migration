import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class ForestLevel3Scene extends BaseLevelScene {
  constructor() { super('ForestLevel3Scene') }

  getLevelNum()  { return 3 }
  getWorldId()   { return 'w3' }
  getWorldNum()  { return 3 }
  getNextScene() { return null }  // Final level of the game

  getSkyColors() {
    return {
      zenith:  [ [36,22,12],   [45,18,8],    [25,10,4],   [3,1,3]    ],
      mid:     [ [98,46,18],   [118,38,8],   [72,22,4],   [7,2,4]    ],
      horizon: [ [188,90,22],  [210,72,10],  [142,42,4],  [10,4,6]   ],
      haze:    [ 0xee5500, 0xff3300, 0x660400 ]
    }
  }

  getOceanColors() {
    return [ [20,48,60], [18,40,52], [40,25,40], [4,4,14] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x221e10, groundTop: 0x2e2818, groundDark: 0x12100a,
      flatBase:   0x1a1608, flatDark:  0x0e0c06, grassColor: 0x26200e,
      treeStyle:  'dead',
      hillColors: [ [42,28,15], [35,22,10], [18,10,6] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1400,r:270},{x:1850,r:290},{x:2400,r:275},{x:2950,r:300},
        {x:3500,r:290},{x:4050,r:315},{x:4600,r:295},{x:5150,r:275},
        {x:5700,r:280},{x:6200,r:265},{x:6700,r:255},{x:7050,r:230}
      ],
      sharkSpdMin: 72, sharkSpdMax: 128,
      hunterXs: [150, 285, 430, 570, 660],
      hunterIntMin: 50, hunterIntMax: 80,
      hawkInterval: 135,
      whaleXs: [1650, 2800, 4000, 5300, 6200, 6900]
    }
  }

  init(data) {
    super.init(data)
    this.emberParticles = []
    this.windTimer = 0
    this.gustActive = false
    this.gustTimer  = 0
  }

  create() {
    super.create()
    this._initWildfire()
    this._initOceanFireDebris()
    this.showLabel('Forest 3 — INFERNO! Everything burns!')
  }

  _initWildfire() {
    const H = this.scale.height
    const groundY = H - 70

    // Dense fire zones covering most of the land section
    this.fireGroup = this.physics.add.staticGroup()
    ;[80, 185, 295, 405, 505, 615, 690].forEach(fx => {
      this._drawStaticFire(fx, groundY, 82, 132)
      const zone = this.add.rectangle(fx, groundY - 66, 82, 132, 0xff2200, 0).setDepth(6)
      this.physics.add.existing(zone, true)
      this.fireGroup.add(zone)
    })
    this.physics.add.overlap(this.player, this.fireGroup, () => this.takeDamage(), null, this)

    // Heavy smoke overlay — reduced visibility
    this.smokeGfx = this.add.graphics().setScrollFactor(0).setDepth(23)
    this.smokeGfx.fillStyle(0x110804, 0.22); this.smokeGfx.fillRect(0, 0, 800, 500)

    this.emberGfx = this.add.graphics().setScrollFactor(0).setDepth(24)
    this._spawnEmbers(60)
  }

  _initOceanFireDebris() {
    const H = this.scale.height
    // Burning debris floating in the ocean — mid-screen hazards
    ;[
      { x: 1950, y: H - 180 },
      { x: 3400, y: H - 260 },
      { x: 4800, y: H - 155 },
      { x: 6100, y: H - 220 }
    ].forEach(({ x, y }) => {
      // Visual
      const dg = this.add.graphics().setDepth(11)
      dg.fillStyle(0x553311, 0.9); dg.fillEllipse(x, y + 18, 68, 20)
      dg.fillStyle(0xdd3300, 0.85); dg.fillTriangle(x - 18, y, x, y - 55, x + 18, y)
      dg.fillStyle(0xff6600, 0.72); dg.fillTriangle(x - 10, y, x + 4, y - 42, x + 12, y)
      dg.fillStyle(0xffcc00, 0.5);  dg.fillTriangle(x - 5, y - 8, x, y - 36, x + 7, y - 8)
      // Hazard zone
      const zone = this.add.rectangle(x, y - 20, 68, 80, 0xff2200, 0).setDepth(6)
      this.physics.add.existing(zone, true)
      this.fireGroup.add(zone)
    })
  }

  _drawStaticFire(fx, groundY, fw, fh) {
    const g = this.add.graphics().setDepth(11)
    g.fillStyle(0xdd1800, 0.92); g.fillTriangle(fx - fw/2, groundY, fx, groundY - fh, fx + fw/2, groundY)
    g.fillStyle(0xff3500, 0.82); g.fillTriangle(fx - fw*0.4, groundY, fx - 6, groundY - fh*0.9, fx + fw*0.4, groundY)
    g.fillStyle(0xff8800, 0.72); g.fillTriangle(fx - fw*0.27, groundY, fx + 5, groundY - fh*0.72, fx + fw*0.27, groundY)
    g.fillStyle(0xffdd00, 0.54); g.fillTriangle(fx - fw*0.15, groundY - fh*0.12, fx, groundY - fh*0.62, fx + fw*0.15, groundY - fh*0.12)
    g.fillStyle(0xffffff, 0.28); g.fillTriangle(fx - 6, groundY - fh*0.33, fx, groundY - fh*0.58, fx + 6, groundY - fh*0.33)
  }

  _spawnEmbers(count) {
    for (let i = 0; i < count; i++) {
      this.emberParticles.push({
        x: Phaser.Math.Between(0, 800),
        y: Phaser.Math.Between(80, 500),
        vx: Phaser.Math.FloatBetween(-1.5, 1.5),
        vy: -Phaser.Math.FloatBetween(1.0, 3.2),
        size: Phaser.Math.FloatBetween(1.5, 4.5),
        alpha: Phaser.Math.FloatBetween(0.5, 0.95),
        life: Phaser.Math.FloatBetween(0.3, 1.0)
      })
    }
  }

  onLevelUpdate(_time, delta, _p) {
    if (this.gameOver || this.levelComplete) return
    this._updateEmbers()
    this._updateHeatGusts(delta)
  }

  _updateEmbers() {
    const W = 800, H = 500
    this.emberGfx.clear()
    this.emberParticles.forEach(e => {
      e.x += e.vx; e.y += e.vy; e.life -= 0.011
      if (e.life <= 0 || e.y < -10) {
        e.x = Phaser.Math.Between(0, W); e.y = H + 5
        e.vy = -Phaser.Math.FloatBetween(1.0, 3.2)
        e.vx = Phaser.Math.FloatBetween(-1.5, 1.5)
        e.life = Phaser.Math.FloatBetween(0.4, 1.0)
        e.alpha = Phaser.Math.FloatBetween(0.5, 0.95)
      }
      const color = e.life > 0.5 ? 0xff4400 : e.life > 0.22 ? 0xffaa00 : 0xbb4422
      this.emberGfx.fillStyle(color, e.alpha * Math.min(e.life * 2, 1))
      this.emberGfx.fillCircle(e.x, e.y, e.size)
    })
  }

  _updateHeatGusts(delta) {
    this.windTimer += delta
    if (!this.gustActive) {
      if (this.windTimer > Phaser.Math.Between(200, 380)) {
        this.windTimer = 0; this.gustActive = true; this.gustTimer = 0
      }
    } else {
      this.gustTimer += delta
      // Chaotic heat updraft
      this.player.setVelocityX(this.player.body.velocity.x - 42)
      this.player.setVelocityY(this.player.body.velocity.y + Phaser.Math.Between(-35, 35))
      if (this.gustTimer > 160) { this.gustActive = false; this.windTimer = 0 }
    }
  }
}
