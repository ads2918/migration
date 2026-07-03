import BaseLevelScene from './BaseLevelScene.js'
import Phaser from 'phaser'

export default class ForestLevel1Scene extends BaseLevelScene {
  constructor() { super('ForestLevel1Scene') }

  getLevelNum()  { return 1 }
  getWorldId()   { return 'w3' }
  getWorldNum()  { return 3 }
  getNextScene() { return 'ForestLevel2Scene' }

  // Smoky orange-red sky throughout — fire on the horizon
  getSkyColors() {
    return {
      zenith:  [ [28,18,12],   [35,14,8],    [20,8,6],    [5,3,4]    ],
      mid:     [ [78,38,18],   [92,32,12],   [58,18,8],   [9,4,6]    ],
      horizon: [ [155,75,28],  [178,65,18],  [115,35,8],  [14,7,10]  ],
      haze:    [ 0xcc5511, 0xdd4400, 0x440800 ]
    }
  }

  getOceanColors() {
    return [ [25,58,72], [22,48,62], [50,32,52], [6,6,18] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x2e4518, groundTop: 0x3c5820, groundDark: 0x1c2e0c,
      flatBase:   0x263c14, flatDark:  0x16280a, grassColor: 0x3a5218,
      treeStyle:  'pine',
      hillColors: [ [45,32,20], [38,25,15], [22,14,10] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1500,r:260},{x:2000,r:280},{x:2700,r:260},{x:3400,r:290},
        {x:4100,r:280},{x:4800,r:300},{x:5500,r:270},{x:6200,r:260},{x:6800,r:240}
      ],
      sharkSpdMin: 60, sharkSpdMax: 110,
      hunterXs: [180, 360, 530],
      hunterIntMin: 68, hunterIntMax: 108,
      hawkInterval: 195,
      whaleXs: [1800, 3100, 4400, 5700, 6500]
    }
  }

  init(data) {
    super.init(data)
    this.emberParticles = []
  }

  create() {
    super.create()
    this._initWildfire()
    this.showLabel('Forest 1 — Wildfires ahead! Fly high!')
  }

  _initWildfire() {
    const H = this.scale.height
    const groundY = H - 70

    // Fire hazard zones in world space — player takes damage flying too low near fires
    this.fireGroup = this.physics.add.staticGroup()
    ;[320, 490, 640].forEach(fx => {
      this._drawStaticFire(fx, groundY, 70, 105)
      const zone = this.add.rectangle(fx, groundY - 52, 70, 104, 0xff3300, 0).setDepth(6)
      this.physics.add.existing(zone, true)
      this.fireGroup.add(zone)
    })
    this.physics.add.overlap(this.player, this.fireGroup, () => this.takeDamage(), null, this)

    // Light smoke overlay
    this.smokeGfx = this.add.graphics().setScrollFactor(0).setDepth(23)
    this.smokeGfx.fillStyle(0x221408, 0.07); this.smokeGfx.fillRect(0, 0, 800, 500)

    // Ember particles (screen-space atmosphere)
    this.emberGfx = this.add.graphics().setScrollFactor(0).setDepth(24)
    this._spawnEmbers(22)
  }

  _drawStaticFire(fx, groundY, fw, fh) {
    const g = this.add.graphics().setDepth(11)
    g.fillStyle(0xbb1e00, 0.88); g.fillTriangle(fx - fw/2, groundY, fx, groundY - fh, fx + fw/2, groundY)
    g.fillStyle(0xee4400, 0.78); g.fillTriangle(fx - fw*0.36, groundY, fx - 4, groundY - fh*0.86, fx + fw*0.36, groundY)
    g.fillStyle(0xff7700, 0.68); g.fillTriangle(fx - fw*0.24, groundY, fx + 4, groundY - fh*0.68, fx + fw*0.24, groundY)
    g.fillStyle(0xffcc00, 0.5);  g.fillTriangle(fx - fw*0.12, groundY - fh*0.18, fx, groundY - fh*0.58, fx + fw*0.12, groundY - fh*0.18)
    g.fillStyle(0xffffff, 0.22); g.fillTriangle(fx - 4, groundY - fh*0.38, fx, groundY - fh*0.55, fx + 4, groundY - fh*0.38)
  }

  _spawnEmbers(count) {
    for (let i = 0; i < count; i++) {
      this.emberParticles.push({
        x: Phaser.Math.Between(0, 800),
        y: Phaser.Math.Between(200, 500),
        vx: Phaser.Math.FloatBetween(-0.9, 0.9),
        vy: -Phaser.Math.FloatBetween(0.7, 2.2),
        size: Phaser.Math.FloatBetween(1.2, 3.2),
        alpha: Phaser.Math.FloatBetween(0.4, 0.85),
        life: Phaser.Math.FloatBetween(0.4, 1.0)
      })
    }
  }

  onLevelUpdate(_time, _delta, _p) {
    if (this.gameOver || this.levelComplete) return
    this._updateEmbers()
  }

  _updateEmbers() {
    const W = 800, H = 500
    this.emberGfx.clear()
    this.emberParticles.forEach(e => {
      e.x += e.vx; e.y += e.vy; e.life -= 0.007
      if (e.life <= 0 || e.y < -10) {
        e.x = Phaser.Math.Between(0, W); e.y = H + 5
        e.vy = -Phaser.Math.FloatBetween(0.7, 2.2)
        e.vx = Phaser.Math.FloatBetween(-0.9, 0.9)
        e.life = Phaser.Math.FloatBetween(0.5, 1.0)
        e.alpha = Phaser.Math.FloatBetween(0.4, 0.85)
      }
      const color = e.life > 0.55 ? 0xff6600 : e.life > 0.28 ? 0xffaa00 : 0x996644
      this.emberGfx.fillStyle(color, e.alpha * e.life)
      this.emberGfx.fillCircle(e.x, e.y, e.size)
    })
  }
}
