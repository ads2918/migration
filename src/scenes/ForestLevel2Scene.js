import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class ForestLevel2Scene extends BaseLevelScene {
  constructor() { super('ForestLevel2Scene') }

  getLevelNum()  { return 2 }
  getWorldId()   { return 'w3' }
  getWorldNum()  { return 3 }
  getNextScene() { return 'ForestLevel3Scene' }

  getSkyColors() {
    return {
      zenith:  [ [32,20,12],   [40,16,8],    [22,9,5],    [4,2,4]    ],
      mid:     [ [88,42,18],   [105,35,10],  [65,20,6],   [8,3,5]    ],
      horizon: [ [172,82,25],  [195,68,14],  [128,38,6],  [12,5,8]   ],
      haze:    [ 0xdd5500, 0xee3800, 0x550600 ]
    }
  }

  getOceanColors() {
    return [ [22,52,65], [20,44,56], [45,28,46], [5,5,16] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x283c14, groundTop: 0x344e1c, groundDark: 0x182608,
      flatBase:   0x20300e, flatDark:  0x121e08, grassColor: 0x2e4814,
      treeStyle:  'pine',
      hillColors: [ [48,34,18], [40,26,12], [20,12,8] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1450,r:265},{x:1950,r:285},{x:2600,r:270},{x:3200,r:295},
        {x:3800,r:285},{x:4400,r:305},{x:5000,r:285},{x:5600,r:270},
        {x:6100,r:265},{x:6600,r:250},{x:7000,r:225}
      ],
      sharkSpdMin: 65, sharkSpdMax: 118,
      hunterXs: [160, 310, 470, 615],
      hunterIntMin: 60, hunterIntMax: 95,
      hawkInterval: 165,
      whaleXs: [1700, 2900, 4200, 5500, 6400, 6900]
    }
  }

  init(data) {
    super.init(data)
    this.emberParticles = []
    this.windTimer = 0
  }

  create() {
    super.create()
    this._initWildfire()
    this.showLabel('Forest 2 — The canopy is ablaze!')
  }

  _initWildfire() {
    const H = this.scale.height
    const groundY = H - 70

    this.fireGroup = this.physics.add.staticGroup()
    ;[120, 260, 390, 530, 655].forEach(fx => {
      this._drawStaticFire(fx, groundY, 75, 118)
      const zone = this.add.rectangle(fx, groundY - 59, 75, 118, 0xff3300, 0).setDepth(6)
      this.physics.add.existing(zone, true)
      this.fireGroup.add(zone)
    })
    this.physics.add.overlap(this.player, this.fireGroup, () => this.takeDamage(), null, this)

    // Medium smoke overlay
    this.smokeGfx = this.add.graphics().setScrollFactor(0).setDepth(23)
    this.smokeGfx.fillStyle(0x1a0c06, 0.13); this.smokeGfx.fillRect(0, 0, 800, 500)

    this.emberGfx = this.add.graphics().setScrollFactor(0).setDepth(24)
    this._spawnEmbers(38)
  }

  _drawStaticFire(fx, groundY, fw, fh) {
    const g = this.add.graphics().setDepth(11)
    g.fillStyle(0xcc2000, 0.9);  g.fillTriangle(fx - fw/2, groundY, fx, groundY - fh, fx + fw/2, groundY)
    g.fillStyle(0xff4400, 0.8);  g.fillTriangle(fx - fw*0.38, groundY, fx - 5, groundY - fh*0.88, fx + fw*0.38, groundY)
    g.fillStyle(0xff8800, 0.7);  g.fillTriangle(fx - fw*0.26, groundY, fx + 4, groundY - fh*0.7, fx + fw*0.26, groundY)
    g.fillStyle(0xffdd00, 0.52); g.fillTriangle(fx - fw*0.14, groundY - fh*0.15, fx, groundY - fh*0.6, fx + fw*0.14, groundY - fh*0.15)
    g.fillStyle(0xffffff, 0.25); g.fillTriangle(fx - 5, groundY - fh*0.35, fx, groundY - fh*0.56, fx + 5, groundY - fh*0.35)
  }

  _spawnEmbers(count) {
    for (let i = 0; i < count; i++) {
      this.emberParticles.push({
        x: Phaser.Math.Between(0, 800),
        y: Phaser.Math.Between(150, 500),
        vx: Phaser.Math.FloatBetween(-1.2, 1.2),
        vy: -Phaser.Math.FloatBetween(0.9, 2.8),
        size: Phaser.Math.FloatBetween(1.5, 3.8),
        alpha: Phaser.Math.FloatBetween(0.45, 0.9),
        life: Phaser.Math.FloatBetween(0.4, 1.0)
      })
    }
  }

  onLevelUpdate(_time, delta, _p) {
    if (this.gameOver || this.levelComplete) return
    this._updateEmbers()
    this._updateSmokeWind(delta)
  }

  _updateEmbers() {
    const W = 800, H = 500
    this.emberGfx.clear()
    this.emberParticles.forEach(e => {
      e.x += e.vx; e.y += e.vy; e.life -= 0.009
      if (e.life <= 0 || e.y < -10) {
        e.x = Phaser.Math.Between(0, W); e.y = H + 5
        e.vy = -Phaser.Math.FloatBetween(0.9, 2.8)
        e.vx = Phaser.Math.FloatBetween(-1.2, 1.2)
        e.life = Phaser.Math.FloatBetween(0.5, 1.0)
        e.alpha = Phaser.Math.FloatBetween(0.45, 0.9)
      }
      const color = e.life > 0.5 ? 0xff5500 : e.life > 0.25 ? 0xffaa00 : 0xaa5533
      this.emberGfx.fillStyle(color, e.alpha * e.life)
      this.emberGfx.fillCircle(e.x, e.y, e.size)
    })
  }

  _updateSmokeWind(delta) {
    // Moderate thermal updraft randomly tilts player
    this.windTimer += delta
    if (this.windTimer > Phaser.Math.Between(220, 380)) {
      this.windTimer = 0
      this.player.setVelocityY(this.player.body.velocity.y + Phaser.Math.Between(-40, 25))
    }
  }
}
