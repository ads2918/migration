import Phaser from 'phaser'
import { getBirdBlobURL } from '../birdSprites.js'
import { addCoins, completeLevel, unlockWorld } from '../gameState.js'
import { playFlap, playCoin, playHurt, playWin } from '../sounds.js'

export const WORLD_W   = 8000
export const LAND_END  = 700
export const COAST_END = 1100
export const OCEAN_END = 7200
export const WIN_X     = 7500

export default class BaseLevelScene extends Phaser.Scene {
  constructor(key) {
    super({ key })
  }

  // ── Override in subclasses ────────────────────────────────────────
  getLevelNum()  { return 1 }
  getWorldId()   { return 'w1' }
  getWorldNum()  { return 1 }
  getNextScene() { return null }

  // Sky: 4 keyframe RGB values at p = 0 / 0.33 / 0.66 / 1.0
  getSkyColors() {
    return {
      zenith:  [ [12,45,110],   [10,35,95],   [22,10,45],  [3,3,18]   ],
      mid:     [ [25,95,195],   [20,85,180],  [130,35,65], [6,6,28]   ],
      horizon: [ [105,175,225], [90,160,215], [255,85,20], [10,10,35] ],
      haze:    [ 0xccddee, 0xffcc88, 0x334466 ]
    }
  }

  getOceanColors() {
    // 4 keyframe [r,g,b] at p = 0 / 0.33 / 0.66 / 1.0
    return [ [15,90,200], [18,100,185], [130,55,100], [8,8,22] ]
  }

  getTerrainConfig() {
    return {
      groundBase:  0x3a6120, groundTop: 0x4e8030, groundDark: 0x2d4e18,
      flatBase:    0x2d5a1b, flatDark:  0x224415, grassColor: 0x5a9038,
      treeStyle:   'pine',  // 'pine' | 'autumn' | 'dead'
      hillColors:  [ [55,90,75], [80,60,55], [30,20,38] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1800,r:220},{x:2500,r:280},{x:3300,r:250},
        {x:4100,r:300},{x:4900,r:260},{x:5700,r:300},{x:6400,r:220}
      ],
      sharkSpdMin: 35, sharkSpdMax: 70,
      hunterXs: [350, 560],
      hunterIntMin: 100, hunterIntMax: 160,
      hawkInterval: 280,
      whaleXs: [2100, 3500, 4700, 5900, 6700]
    }
  }

  // Subclasses override this for special per-level effects (wind, lightning, etc.)
  onLevelUpdate(_time, _delta, _p) {}

  // ── Shared lifecycle ──────────────────────────────────────────────
  init(data) {
    this.birdData      = data.bird
    this.lives         = 3
    this.invincible    = false
    this.gameOver      = false
    this.levelComplete = false
    this.lastSection   = ''
    this.sessionCoins  = 0
  }

  preload() {
    this.buildEnemyTextures()
    const blobURLs = []
    ;[['bird_up', false], ['bird_down', true]].forEach(([key, wd]) => {
      if (this.textures.exists(key)) this.textures.remove(key)
      const url = getBirdBlobURL(this.birdData.id, wd)
      blobURLs.push(url)
      this.load.svg(key, url, { width: 128, height: 64 })
    })
    this.events.once('create', () => blobURLs.forEach(u => URL.revokeObjectURL(u)))
  }

  buildEnemyTextures() {
    const sf = this.make.graphics({ add: false })
    sf.fillStyle(0x5a7a8a); sf.fillTriangle(14, 36, 0, 36, 5, 0)
    sf.fillStyle(0x4a6a7a); sf.fillTriangle(14, 36, 28, 36, 22, 8)
    sf.generateTexture('shark', 30, 38); sf.destroy()

    const wh = this.make.graphics({ add: false })
    wh.fillStyle(0x1a2a35); wh.fillEllipse(44, 40, 75, 52)
    wh.fillStyle(0xe8eeee); wh.fillEllipse(50, 50, 52, 22)
    wh.fillStyle(0x1a2a35)
    wh.fillTriangle(8, 30, 0, 18, 8, 45); wh.fillTriangle(8, 45, 0, 45, 8, 55)
    wh.fillStyle(0x000000); wh.fillCircle(65, 32, 4)
    wh.fillStyle(0xffffff, 0.6); wh.fillCircle(66, 31, 1.5)
    wh.generateTexture('whale', 90, 80); wh.destroy()

    const eb = this.make.graphics({ add: false })
    eb.fillStyle(0x5a3008); eb.fillEllipse(20, 6, 42, 10)
    eb.fillStyle(0x6b3a10); eb.fillEllipse(22, 12, 30, 14)
    eb.fillStyle(0x6b3a10); eb.fillCircle(35, 10, 8)
    eb.fillStyle(0xddbb00); eb.fillTriangle(41, 10, 48, 12, 41, 14)
    eb.fillStyle(0x000000); eb.fillCircle(37, 8, 2)
    eb.generateTexture('hawk', 50, 24); eb.destroy()

    const bl = this.make.graphics({ add: false })
    bl.fillStyle(0xffee22); bl.fillCircle(3, 3, 3)
    bl.generateTexture('bullet', 8, 8); bl.destroy()

    const cg = this.make.graphics({ add: false })
    cg.fillStyle(0xb8860b); cg.fillCircle(9, 9, 9)
    cg.fillStyle(0xFFD700); cg.fillCircle(9, 9, 8)
    cg.fillStyle(0xFFEC6E); cg.fillCircle(7, 7, 4)
    cg.generateTexture('coin', 18, 18); cg.destroy()
  }

  create() {
    const tc = this.getTerrainConfig()
    const ec = this.getEnemyConfig()
    const W  = this.scale.width
    const H  = this.scale.height

    this.physics.world.setBounds(0, 0, WORLD_W, H)

    this.skyGfx = this.add.graphics().setScrollFactor(0).setDepth(0)

    this.stars = []
    for (let i = 0; i < 100; i++) {
      this.stars.push(
        this.add.circle(
          Phaser.Math.Between(0, W), Phaser.Math.Between(0, H * 0.65),
          Phaser.Math.FloatBetween(0.4, 2), 0xffffff, 0
        ).setScrollFactor(0).setDepth(1)
      )
    }

    this.shootingStars = []
    for (let i = 0; i < 3; i++) {
      const ss = this.add.graphics().setScrollFactor(0).setDepth(2).setAlpha(0)
      this.shootingStars.push({ gfx: ss, active: false, timer: Phaser.Math.Between(400, 900) })
    }

    this.sunAtmo  = this.add.circle(0, 0, 80, 0xFFCC44, 0.08).setScrollFactor(0).setDepth(2)
    this.sunOuter = this.add.circle(0, 0, 55, 0xFFEE88, 0.18).setScrollFactor(0).setDepth(2)
    this.sunInner = this.add.circle(0, 0, 34, 0xFFF4AA, 0.4).setScrollFactor(0).setDepth(2)
    this.sun      = this.add.circle(0, 0, 26, 0xFFFFCC).setScrollFactor(0).setDepth(3)
    this.moonGlow = this.add.circle(0, 0, 32, 0xCCDDEE, 0.15).setAlpha(0).setScrollFactor(0).setDepth(2)
    this.moon     = this.add.circle(0, 0, 18, 0xEEEEDD).setAlpha(0).setScrollFactor(0).setDepth(3)
    this.sunReflectX = 0

    this.cloudData = []
    for (let i = 0; i < 9; i++) {
      this.cloudData.push({
        worldX: i * 950 + Phaser.Math.Between(0, 600),
        y:      Phaser.Math.Between(38, 145),
        scale:  Phaser.Math.FloatBetween(0.55, 1.5),
        factor: Phaser.Math.FloatBetween(0.06, 0.2),
        variant: Phaser.Math.Between(0, 2),
        gfx:    this.add.graphics().setScrollFactor(0).setDepth(4)
      })
    }

    this.hillsGfx = this.add.graphics().setScrollFactor(0).setDepth(3)

    const groundY = H - 70
    const t = this.add.graphics().setDepth(5)

    // Ground
    t.fillStyle(tc.groundBase); t.fillRect(0, groundY, LAND_END, H - groundY)
    t.fillStyle(tc.groundTop);  t.fillRect(0, groundY, LAND_END, 12)
    t.fillStyle(tc.groundDark); t.fillRect(0, H - 28, LAND_END, 28)

    if (tc.treeStyle !== 'dead') {
      t.lineStyle(1, tc.grassColor, 0.4)
      for (let gx = 10; gx < LAND_END; gx += 14) {
        const gy = groundY + Phaser.Math.Between(0, 8)
        t.beginPath(); t.moveTo(gx, gy); t.lineTo(gx + 3, gy - 6); t.strokePath()
      }
    }

    // Flat land base under hills
    t.fillStyle(tc.flatBase);  t.fillRect(0, H - 55, LAND_END, H)
    t.fillStyle(tc.flatDark);  t.fillRect(0, H - 22, LAND_END, 22)

    // Coast
    t.fillStyle(0xd4b870); t.fillRect(LAND_END, groundY + 8, COAST_END - LAND_END, H - groundY - 8)
    t.fillStyle(0xc0a450); t.fillRect(LAND_END, H - 30, COAST_END - LAND_END, 30)
    t.fillStyle(0x9ab8c8, 0.3); t.fillRect(LAND_END + 200, H - 45, 200, 45)

    this.drawTrees(t, groundY, tc)

    ec.hunterXs.forEach(hx => this.drawHunter(t, hx, groundY))

    this.oceanRect = this.add.rectangle(
      (COAST_END + OCEAN_END) / 2, H - 32, OCEAN_END - COAST_END, 65, 0x1565C0
    ).setDepth(5)
    this.oceanDepthGfx = this.add.graphics().setScrollFactor(0).setDepth(6)

    const ig = this.add.graphics().setDepth(5)
    const ix = OCEAN_END
    ig.fillStyle(0xb89840); ig.fillEllipse(ix + 360, H - 36, 720, 76)
    ig.fillStyle(0xd8c070); ig.fillEllipse(ix + 350, H - 40, 700, 80)
    ig.fillStyle(0x3a6e24); ig.fillEllipse(ix + 350, H - 78, 510, 72)
    ig.fillStyle(0x4a8830); ig.fillEllipse(ix + 320, H - 84, 380, 55)
    ;[ix + 185, ix + 325, ix + 460, ix + 575].forEach(px => {
      ig.fillStyle(0x4a2e10); ig.fillRect(px - 4, H - 134, 8, 58)
      ig.fillStyle(0x2d6820)
      ig.fillTriangle(px, H - 144, px - 32, H - 114, px, H - 129)
      ig.fillTriangle(px, H - 144, px + 32, H - 114, px, H - 129)
      ig.fillTriangle(px, H - 144, px - 16, H - 104, px + 12, H - 129)
      ig.fillTriangle(px, H - 144, px + 16, H - 104, px - 12, H - 129)
      ig.fillStyle(0x3a8028)
      ig.fillTriangle(px - 5, H - 134, px - 22, H - 116, px + 5, H - 128)
      ig.fillTriangle(px + 5, H - 134, px + 22, H - 116, px - 5, H - 128)
    })
    ig.fillStyle(0xf0f0f0); ig.fillRect(ix + 640, H - 160, 4, 60)
    ig.fillStyle(0xff2222); ig.fillTriangle(ix + 644, H - 160, ix + 644, H - 143, ix + 678, H - 151)

    this.wavesGfx = this.add.graphics().setScrollFactor(0).setDepth(7)

    // Coins
    this.coinGroup = this.physics.add.staticGroup()
    ;[
      [420,185],[580,160],[680,200],[860,175],[1000,195],
      [1350,160],[1600,210],[1900,175],[2200,200],[2550,160],
      [2850,210],[3100,175],[3450,195],[3750,160],[4050,200],
      [4350,175],[4650,210],[4950,160],[5200,195],[5500,175],
      [5750,210],[6050,160],[6300,195],[6600,175],[6900,210],
      [7050,165],[7150,200],[7260,175],[7370,195],[7420,160]
    ].forEach(([cx, cy]) => this.coinGroup.create(cx, cy, 'coin').setDepth(8))

    // Player
    this.player = this.physics.add.sprite(200, 250, 'bird_up').setDepth(10)
    this.player.body.setSize(58, 24)
    this.player.setCollideWorldBounds(true)
    this.wingDown  = false
    this.flapTimer = 0

    this.physics.add.overlap(this.player, this.coinGroup, (_p, coin) => {
      coin.destroy(); this.sessionCoins++; playCoin()
      const fl = this.add.text(this.player.x, this.player.y - 22, '+1', {
        fontSize: '14px', color: '#FFD700', stroke: '#000', strokeThickness: 2
      }).setDepth(22)
      this.tweens.add({ targets: fl, y: fl.y - 32, alpha: 0, duration: 750, onComplete: () => fl.destroy() })
    }, null, this)

    // Enemies
    this.enemies = this.physics.add.group()
    this.bullets = this.physics.add.group()

    ec.sharkSlots.forEach(sd => {
      const s = this.enemies.create(sd.x, H - 52, 'shark').setDepth(9)
      s.body.setAllowGravity(false); s.body.setSize(18, 32); s.isShark = true
      s.minX = sd.x - sd.r / 2; s.maxX = sd.x + sd.r / 2
      s.setVelocityX((Math.random() < 0.5 ? 1 : -1) * Phaser.Math.Between(ec.sharkSpdMin, ec.sharkSpdMax))
    })

    this.whaleData = []
    ec.whaleXs.forEach(wx => {
      const sp = this.physics.add.sprite(wx, H + 80, 'whale').setDepth(8)
      sp.body.setAllowGravity(false); sp.body.setSize(70, 65); sp.isWhale = true
      this.enemies.add(sp)
      this.whaleData.push({ sprite: sp, baseX: wx, timer: Phaser.Math.Between(300, 700), active: false })
    })

    this.hunterData = ec.hunterXs.map(x => ({
      x, timer: Phaser.Math.Between(0, 90),
      interval: Phaser.Math.Between(ec.hunterIntMin, ec.hunterIntMax)
    }))
    this.hawkTimer    = 0
    this.hawkInterval = ec.hawkInterval

    this.physics.add.overlap(this.player, this.enemies, () => this.takeDamage(), null, this)
    this.physics.add.overlap(this.player, this.bullets, (_p, bullet) => {
      bullet.destroy(); this.takeDamage()
    }, null, this)

    this.cameras.main.setBounds(0, 0, WORLD_W, H)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)
    this.cameras.main.fadeIn(800)

    this.createUI()
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd    = this.input.keyboard.addKeys('W,S,A,D')
    this.createTouchControls()
    this.showLabel(`Level ${this.getLevelNum()} — Fly south! Reach the island.`)
  }

  // ── Touch / virtual joystick ──────────────────────────────────────
  createTouchControls() {
    this.touch = { left: false, right: false, up: false, down: false }
    this._joystickPointerId = null
    this._joystickOrigin    = { x: 0, y: 0 }

    const BASE_R  = 52
    const THUMB_R = 26
    const DEAD    = 0.25

    this._joyBase  = this.add.circle(0, 0, BASE_R,  0xffffff, 0.18).setScrollFactor(0).setDepth(25).setVisible(false)
    this._joyThumb = this.add.circle(0, 0, THUMB_R, 0xffffff, 0.50).setScrollFactor(0).setDepth(26).setVisible(false)

    this.input.on('pointerdown', pointer => {
      if (this._joystickPointerId !== null) return
      this._joystickPointerId = pointer.id
      this._joystickOrigin    = { x: pointer.x, y: pointer.y }
      this._joyBase.setPosition(pointer.x, pointer.y).setVisible(true)
      this._joyThumb.setPosition(pointer.x, pointer.y).setVisible(true)
    })

    this.input.on('pointermove', pointer => {
      if (pointer.id !== this._joystickPointerId) return
      const dx   = pointer.x - this._joystickOrigin.x
      const dy   = pointer.y - this._joystickOrigin.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const cap  = Math.min(dist, BASE_R)
      const ang  = Math.atan2(dy, dx)
      this._joyThumb.setPosition(
        this._joystickOrigin.x + Math.cos(ang) * cap,
        this._joystickOrigin.y + Math.sin(ang) * cap
      )
      const nx = dx / BASE_R
      const ny = dy / BASE_R
      this.touch.left  = nx < -DEAD
      this.touch.right = nx >  DEAD
      this.touch.up    = ny < -DEAD
      this.touch.down  = ny >  DEAD
    })

    const releaseJoy = pointer => {
      if (pointer.id !== this._joystickPointerId) return
      this._joystickPointerId = null
      this._joyBase.setVisible(false)
      this._joyThumb.setVisible(false)
      this.touch = { left: false, right: false, up: false, down: false }
    }
    this.input.on('pointerup',     releaseJoy)
    this.input.on('pointercancel', releaseJoy)
  }

  // ── Tree drawing (handles all 3 styles) ────────────────────────────
  drawTrees(t, groundY, tc) {
    const backXs  = [40, 100, 165, 230, 310, 400, 490, 570, 636]
    const frontXs = [70, 145, 210, 290, 370, 455, 535, 610]

    if (tc.treeStyle === 'dead') {
      backXs.forEach(tx => {
        const th = Phaser.Math.Between(35, 58)
        t.fillStyle(0x3a2a1a); t.fillRect(tx - 3, groundY - th, 6, th)
        t.lineStyle(2, 0x2a1a0a, 0.6)
        t.beginPath(); t.moveTo(tx, groundY - th); t.lineTo(tx - 14, groundY - th * 0.65); t.strokePath()
        t.beginPath(); t.moveTo(tx, groundY - th); t.lineTo(tx + 12, groundY - th * 0.75); t.strokePath()
        t.beginPath(); t.moveTo(tx, groundY - th * 0.55); t.lineTo(tx - 10, groundY - th * 0.35); t.strokePath()
      })
      frontXs.forEach(tx => {
        const th = Phaser.Math.Between(50, 78)
        t.fillStyle(0x2e1e0a); t.fillRect(tx - 4, groundY - th, 8, th)
        t.lineStyle(2.5, 0x1e1005, 0.65)
        t.beginPath(); t.moveTo(tx, groundY - th); t.lineTo(tx - 20, groundY - th * 0.7); t.strokePath()
        t.beginPath(); t.moveTo(tx, groundY - th); t.lineTo(tx + 18, groundY - th * 0.8); t.strokePath()
        t.beginPath(); t.moveTo(tx, groundY - th * 0.6); t.lineTo(tx - 16, groundY - th * 0.4); t.strokePath()
        t.beginPath(); t.moveTo(tx, groundY - th * 0.6); t.lineTo(tx + 14, groundY - th * 0.45); t.strokePath()
      })
    } else if (tc.treeStyle === 'autumn') {
      backXs.forEach(tx => {
        const th = Phaser.Math.Between(40, 62), tw = Phaser.Math.Between(14, 20)
        t.fillStyle(0x6b3a12); t.fillRect(tx - 3, groundY - th * 0.35, 6, th * 0.38)
        t.fillStyle(0xcc4400); t.fillTriangle(tx, groundY - th, tx - tw, groundY - th * 0.45, tx + tw, groundY - th * 0.45)
        t.fillStyle(0xdd6600); t.fillTriangle(tx, groundY - th * 0.72, tx - tw * 1.1, groundY - th * 0.28, tx + tw * 1.1, groundY - th * 0.28)
      })
      frontXs.forEach(tx => {
        const th = Phaser.Math.Between(55, 82), tw = Phaser.Math.Between(18, 27)
        t.fillStyle(0x6b3a12); t.fillRect(tx - 4, groundY - th * 0.38, 8, th * 0.38)
        t.fillStyle(0xbb3300); t.fillTriangle(tx, groundY - th, tx - tw, groundY - th * 0.5, tx + tw, groundY - th * 0.5)
        t.fillStyle(0xdd5500); t.fillTriangle(tx, groundY - th * 0.68, tx - tw * 1.2, groundY - th * 0.28, tx + tw * 1.2, groundY - th * 0.28)
        t.fillStyle(0xee8800); t.fillTriangle(tx, groundY - th * 0.48, tx - tw * 1.35, groundY - th * 0.08, tx + tw * 1.35, groundY - th * 0.08)
      })
    } else if (tc.treeStyle === 'cactus') {
      backXs.forEach(tx => {
        const th = Phaser.Math.Between(28, 48)
        t.fillStyle(0x4a7830); t.fillRect(tx - 4, groundY - th, 8, th)
        const ay = groundY - Math.round(th * 0.58)
        t.fillRect(tx - 18, ay, 14, 7); t.fillRect(tx - 18, ay - 12, 7, 12)
        t.fillRect(tx + 4,  ay + 4, 14, 7); t.fillRect(tx + 11, ay - 8, 7, 12)
        t.lineStyle(0.8, 0x2a4a14, 0.7)
        for (let si = 0; si < 3; si++) {
          const sy = groundY - Math.round(th * 0.25) - si * Math.round(th * 0.2)
          t.beginPath(); t.moveTo(tx + 4, sy); t.lineTo(tx + 9, sy - 2); t.strokePath()
          t.beginPath(); t.moveTo(tx - 4, sy); t.lineTo(tx - 9, sy - 2); t.strokePath()
        }
      })
      frontXs.forEach(tx => {
        const th = Phaser.Math.Between(42, 68)
        t.fillStyle(0x3d6828); t.fillRect(tx - 5, groundY - th, 10, th)
        const ay1 = groundY - Math.round(th * 0.55)
        t.fillRect(tx - 22, ay1, 17, 8); t.fillRect(tx - 22, ay1 - 15, 8, 15)
        const ay2 = groundY - Math.round(th * 0.65)
        t.fillRect(tx + 5, ay2, 17, 8); t.fillRect(tx + 14, ay2 - 18, 8, 18)
        t.lineStyle(1, 0x2a4a14, 0.7)
        for (let si = 0; si < 4; si++) {
          const sy = groundY - Math.round(th * 0.2) - si * Math.round(th * 0.18)
          t.beginPath(); t.moveTo(tx + 5, sy); t.lineTo(tx + 11, sy - 3); t.strokePath()
          t.beginPath(); t.moveTo(tx - 5, sy); t.lineTo(tx - 11, sy - 3); t.strokePath()
        }
      })
    } else {
      // Pine (Level 1 default)
      backXs.forEach(tx => {
        const th = Phaser.Math.Between(40, 62), tw = Phaser.Math.Between(14, 20)
        t.fillStyle(0x254a18); t.fillRect(tx - 3, groundY - th * 0.35, 6, th * 0.38)
        t.fillStyle(0x2d6020); t.fillTriangle(tx, groundY - th, tx - tw, groundY - th * 0.45, tx + tw, groundY - th * 0.45)
        t.fillStyle(0x357025); t.fillTriangle(tx, groundY - th * 0.72, tx - tw * 1.1, groundY - th * 0.28, tx + tw * 1.1, groundY - th * 0.28)
      })
      frontXs.forEach(tx => {
        const th = Phaser.Math.Between(55, 82), tw = Phaser.Math.Between(18, 27)
        t.fillStyle(0x4a2e10); t.fillRect(tx - 4, groundY - th * 0.38, 8, th * 0.38)
        t.fillStyle(0x265218); t.fillTriangle(tx, groundY - th, tx - tw, groundY - th * 0.5, tx + tw, groundY - th * 0.5)
        t.fillStyle(0x2e6a20); t.fillTriangle(tx, groundY - th * 0.68, tx - tw * 1.2, groundY - th * 0.28, tx + tw * 1.2, groundY - th * 0.28)
        t.fillStyle(0x3a7c28); t.fillTriangle(tx, groundY - th * 0.48, tx - tw * 1.35, groundY - th * 0.08, tx + tw * 1.35, groundY - th * 0.08)
      })
    }
  }

  drawHunter(t, hx, gy) {
    // Shadow
    t.fillStyle(0x000000, 0.14)
    t.fillEllipse(hx, gy - 1, 19, 5)

    // Boots – dark leather
    t.fillStyle(0x1a0e06)
    t.fillRect(hx - 5, gy - 7, 4, 7)
    t.fillRect(hx + 1,  gy - 7, 4, 7)
    t.fillStyle(0x2e1a10, 0.45)
    t.fillRect(hx - 4, gy - 7, 2, 5)    // shine

    // Camo pants – dark olive
    t.fillStyle(0x3c3a18)
    t.fillRect(hx - 4, gy - 15, 4, 9)
    t.fillRect(hx + 1,  gy - 15, 4, 9)
    // Camo spots
    t.fillStyle(0x26260c, 0.6)
    t.fillRect(hx - 3, gy - 13, 2, 2)
    t.fillRect(hx + 2,  gy - 10, 1, 3)
    t.fillRect(hx - 1, gy -  8, 2, 2)

    // Orange safety vest
    t.fillStyle(0xdd5000)
    t.fillRect(hx - 6, gy - 26, 12, 12)
    t.fillStyle(0x952e00)
    t.fillRect(hx - 6, gy - 26, 3, 12)   // left shadow
    t.fillRect(hx + 3,  gy - 26, 3, 12)   // right shadow
    t.fillStyle(0xff7a28, 0.38)
    t.fillRect(hx - 3, gy - 25, 3, 5)    // highlight
    // Reflective safety strips
    t.fillStyle(0xffee88, 0.78)
    t.fillRect(hx - 5, gy - 22, 11, 1)
    t.fillRect(hx - 5, gy - 18, 11, 1)
    t.fillStyle(0xffee88, 0.42)
    t.fillRect(hx - 1, gy - 26, 1, 12)   // vertical strip

    // Arms
    t.fillStyle(0xdd5000)
    t.fillRect(hx + 6,  gy - 25, 4, 8)   // right arm raised
    t.fillRect(hx - 10, gy - 24, 4, 6)   // left arm forward
    // Forearms
    t.fillStyle(0xb87f5a)
    t.fillRect(hx + 7,  gy - 19, 3, 5)
    t.fillRect(hx - 9,  gy - 20, 3, 4)
    // Hands
    t.fillCircle(hx + 8,  gy - 16, 2)
    t.fillCircle(hx - 8,  gy - 18, 2)

    // Rifle – wood stock
    t.fillStyle(0x7a3c10)
    t.fillRect(hx + 1, gy - 28, 8, 3)
    t.fillStyle(0x5a2a08)
    t.fillRect(hx + 1, gy - 28, 8, 1)   // top edge
    // Metal receiver
    t.fillStyle(0x3a3a3a)
    t.fillRect(hx + 6, gy - 29, 4, 4)
    // Scope
    t.fillStyle(0x1e1e1e)
    t.fillRect(hx + 3, gy - 31, 6, 2)
    t.fillStyle(0x6688aa, 0.7)
    t.fillRect(hx + 4, gy - 30, 2, 1)   // lens glint
    // Barrel angled up-right
    t.lineStyle(2, 0x3a3a3a)
    t.beginPath(); t.moveTo(hx + 9, gy - 26); t.lineTo(hx + 17, gy - 41); t.strokePath()
    t.lineStyle(0.8, 0x666666)
    t.beginPath(); t.moveTo(hx + 8, gy - 27); t.lineTo(hx + 16, gy - 42); t.strokePath()
    // Muzzle
    t.fillStyle(0x2a2a2a)
    t.fillCircle(hx + 16, gy - 41, 1.5)

    // Collar
    t.fillStyle(0x181608)
    t.fillRect(hx - 2, gy - 29, 4, 3)
    // Neck
    t.fillStyle(0xb87f5a)
    t.fillRect(hx - 2, gy - 32, 3, 3)
    // Head
    t.fillCircle(hx, gy - 36, 4.5)
    t.fillStyle(0x8a5e38, 0.3)
    t.fillCircle(hx + 1, gy - 36, 3.5)  // shading
    // Eye
    t.fillStyle(0x1a1a1a)
    t.fillCircle(hx + 3, gy - 37, 1)
    // Nose
    t.fillStyle(0x9e7048)
    t.fillRect(hx + 3, gy - 35, 2, 1)

    // Orange hunting cap – dome
    t.fillStyle(0xdd5000)
    t.fillEllipse(hx - 1, gy - 41, 11, 5)
    t.fillRect(hx - 5, gy - 39, 10, 4)
    t.fillStyle(0x952e00)
    t.fillRect(hx - 5, gy - 39, 3, 4)   // shadow side
    // Brim (facing right)
    t.fillStyle(0xbb3a00)
    t.fillRect(hx + 4, gy - 39, 5, 2)
    // Highlight
    t.fillStyle(0xff7a28, 0.32)
    t.fillEllipse(hx - 2, gy - 42, 6, 3)
  }

  drawDistantHills() { /* drawn dynamically in updateDistantHills */ }

  drawCloud(g, x, y, scale, variant, timeOfDay) {
    const s    = scale
    const tint = timeOfDay
    const shadowAlpha = tint > 1 ? 0.15 : 0.28
    g.fillStyle(tint > 1 ? 0x334466 : tint > 0.5 ? 0x885533 : 0x7799bb, shadowAlpha)
    if (variant === 0) {
      g.fillEllipse(x + 18 * s, y + 14 * s, 65 * s, 18 * s); g.fillEllipse(x + 50 * s, y + 11 * s, 42 * s, 14 * s)
    } else if (variant === 1) {
      g.fillEllipse(x + 22 * s, y + 14 * s, 80 * s, 18 * s)
    } else {
      g.fillEllipse(x + 14 * s, y + 12 * s, 52 * s, 15 * s)
    }
    const midAlpha = tint > 1 ? 0.55 : 0.72
    const midColor = tint > 1 ? 0x7788aa : tint > 0.5 ? 0xffcc99 : 0xddeeff
    g.fillStyle(midColor, midAlpha)
    if (variant === 0) {
      g.fillCircle(x, y, 22*s); g.fillCircle(x+26*s,y-10*s,19*s); g.fillCircle(x+50*s,y+2*s,21*s)
      g.fillCircle(x+24*s,y+12*s,18*s); g.fillCircle(x+72*s,y+4*s,15*s)
    } else if (variant === 1) {
      g.fillCircle(x,y,18*s); g.fillCircle(x+20*s,y-14*s,22*s); g.fillCircle(x+44*s,y-8*s,19*s)
      g.fillCircle(x+62*s,y+4*s,16*s); g.fillCircle(x+22*s,y+10*s,18*s); g.fillCircle(x+46*s,y+10*s,16*s)
    } else {
      g.fillCircle(x,y,20*s); g.fillCircle(x+22*s,y-8*s,17*s); g.fillCircle(x+38*s,y+2*s,18*s); g.fillCircle(x+18*s,y+10*s,16*s)
    }
    const hiAlpha = tint > 1 ? 0.3 : tint > 0.5 ? 0.7 : 0.9
    const hiColor = tint > 0.5 ? 0xffeecc : 0xffffff
    g.fillStyle(hiColor, hiAlpha)
    if (variant === 0) {
      g.fillCircle(x+3*s,y-5*s,13*s); g.fillCircle(x+28*s,y-14*s,11*s); g.fillCircle(x+51*s,y-4*s,12*s)
    } else if (variant === 1) {
      g.fillCircle(x+2*s,y-2*s,10*s); g.fillCircle(x+22*s,y-18*s,13*s); g.fillCircle(x+46*s,y-12*s,11*s)
    } else {
      g.fillCircle(x+2*s,y-4*s,11*s); g.fillCircle(x+24*s,y-11*s,10*s); g.fillCircle(x+39*s,y-3*s,11*s)
    }
  }

  createUI() {
    const W = this.scale.width
    this.hearts = []
    for (let i = 0; i < 3; i++) {
      this.hearts.push(
        this.add.text(18 + i * 30, 14, '♥', {
          fontSize: '24px', color: '#ff4466', stroke: '#880022', strokeThickness: 2
        }).setScrollFactor(0).setDepth(20)
      )
    }
    const barW = 280
    this.add.rectangle(W/2, 16, barW + 6, 16, 0x000000, 0.5).setScrollFactor(0).setDepth(20)
    this.add.rectangle(W/2, 16, barW, 10, 0x333333).setScrollFactor(0).setDepth(20)
    this.progressFill = this.add.rectangle(W/2 - barW/2, 16, 0, 10, 0x4CAF50)
      .setScrollFactor(0).setDepth(20).setOrigin(0, 0.5)

    // Level badge
    this.add.text(W - 12, 12, `${this.birdData.name}  •  Lvl ${this.getLevelNum()}`, {
      fontSize: '12px', color: '#ffffff', stroke: '#000000', strokeThickness: 3
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(20)

    this.labelText = this.add.text(W/2, 42, '', {
      fontSize: '15px', fontStyle: 'italic', color: '#ffffff', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(20).setAlpha(0)
  }

  showLabel(text) {
    this.labelText.setText(text).setAlpha(0)
    this.tweens.killTweensOf(this.labelText)
    this.tweens.add({ targets: this.labelText, alpha: 1, duration: 400, hold: 2200, yoyo: true })
  }

  getProgress() { return Math.min(1, this.player.x / WIN_X) }
  lerp(a, b, t) { return Math.round(a + (b - a) * t) }
  rgb(r, g, b)  { return Phaser.Display.Color.GetColor(r, g, b) }

  // Interpolate a 4-keyframe color channel array against progress p
  lerpKey(frames, p) {
    const keys = [0, 0.33, 0.66, 1.0]
    for (let i = 0; i < keys.length - 1; i++) {
      if (p <= keys[i + 1]) {
        const t = (p - keys[i]) / (keys[i + 1] - keys[i])
        return frames[i].map((v, j) => Math.round(v + (frames[i + 1][j] - v) * t))
      }
    }
    return frames[frames.length - 1]
  }

  // ── Update loop ────────────────────────────────────────────────────
  update(time, delta) {
    if (this.gameOver || this.levelComplete) return
    const p = this.getProgress()
    this.updateSky(p, time)
    this.updateSunMoon(p)
    this.updateClouds(p)
    this.updateDistantHills(p)
    this.updatePlayer(delta)
    this.updateHunters()
    this.updateEnemies()
    this.updateWaves(time, p)
    this.updateOcean(p)
    this.updateUI(p)
    this.checkSection(p)
    this.checkWin()
    this.onLevelUpdate(time, delta, p)
  }

  updateSky(p, time) {
    const W = this.scale.width, H = this.scale.height
    const sc = this.getSkyColors()
    const g  = this.skyGfx
    g.clear()

    const [zR, zG, zB] = this.lerpKey(sc.zenith, p)
    const [mR, mG, mB] = this.lerpKey(sc.mid, p)
    const [hR, hG, hB] = this.lerpKey(sc.horizon, p)

    const zenith  = this.rgb(zR, zG, zB)
    const mid     = this.rgb(mR, mG, mB)
    const horizon = this.rgb(hR, hG, hB)
    const groundY = H - 70
    const midY    = H * 0.5

    g.fillGradientStyle(zenith, zenith, mid, mid, 1)
    g.fillRect(0, 0, W, midY)
    g.fillGradientStyle(mid, mid, horizon, horizon, 1)
    g.fillRect(0, midY, W, groundY - midY)

    const hazeIdx  = p < 0.33 ? 0 : p < 0.66 ? 1 : 2
    g.fillStyle(sc.haze[hazeIdx], 0.12)
    g.fillRect(0, groundY - 18, W, 18)

    if (p < 0.66) {
      this.stars.forEach(s => s.setAlpha(0))
    } else {
      const t = (p - 0.66) / 0.34
      this.stars.forEach(s => s.setAlpha(t * Phaser.Math.FloatBetween(0.3, 1.0)))
      this.updateShootingStars(p)
    }
  }

  updateShootingStars(p) {
    const W = this.scale.width
    const t = (p - 0.66) / 0.34
    this.shootingStars.forEach(ss => {
      if (!ss.active) {
        ss.timer--
        if (ss.timer <= 0) {
          ss.active = true
          ss.x = Phaser.Math.Between(100, W - 100); ss.y = Phaser.Math.Between(20, 150)
          ss.len = Phaser.Math.Between(40, 90); ss.life = 0; ss.maxLife = 30
        }
      } else {
        ss.life++
        const a = t * Math.sin((ss.life / ss.maxLife) * Math.PI)
        ss.gfx.clear().setAlpha(a)
        ss.gfx.lineStyle(1.5, 0xffffff)
        ss.gfx.beginPath()
        ss.gfx.moveTo(ss.x, ss.y); ss.gfx.lineTo(ss.x + ss.len, ss.y + ss.len * 0.3)
        ss.gfx.strokePath()
        if (ss.life >= ss.maxLife) { ss.active = false; ss.gfx.clear(); ss.timer = Phaser.Math.Between(300, 700) }
      }
    })
  }

  updateSunMoon(p) {
    const W = this.scale.width, H = this.scale.height
    const st  = Math.min(1, p / 0.72)
    const sunX = 80 + (W - 160) * st
    const sunY = H * 0.72 - Math.sin(st * Math.PI) * H * 0.60
    const sa = p < 0.62 ? 1 : Math.max(0, (0.72 - p) / 0.1)

    this.sun.setPosition(sunX, sunY).setAlpha(sa)
    this.sunInner.setPosition(sunX, sunY).setAlpha(sa * 0.55)
    this.sunOuter.setPosition(sunX, sunY).setAlpha(sa * 0.22)
    this.sunAtmo.setPosition(sunX, sunY).setAlpha(sa * 0.1)
    this.sunReflectX = sunX

    if (p > 0.38) {
      const ct = Math.min(1, (p - 0.38) / 0.26)
      this.sun.setFillStyle(this.rgb(255, this.lerp(255, 80, ct), this.lerp(200, 0, ct)))
      this.sunInner.setFillStyle(this.rgb(255, this.lerp(240, 100, ct), this.lerp(150, 20, ct)))
    }

    const moonA = Math.max(0, Math.min(1, (p - 0.52) / 0.18))
    const mt    = Math.max(0, (p - 0.52) / 0.48)
    const mx    = W - 70 - mt * 260
    const my    = H * 0.65 - mt * H * 0.48
    this.moon.setPosition(mx, my).setAlpha(moonA)
    this.moonGlow.setPosition(mx, my).setAlpha(moonA * 0.6)
  }

  updateClouds(p) {
    const camX = this.cameras.main.scrollX
    const tod  = p < 0.33 ? 0 : p < 0.66 ? (p - 0.33) / 0.33 : 1 + (p - 0.66) / 0.34
    this.cloudData.forEach(cd => {
      const sx = cd.worldX - camX * cd.factor
      const wx = ((sx % 960) + 960) % 960 - 240
      cd.gfx.clear()
      this.drawCloud(cd.gfx, wx, cd.y, cd.scale, cd.variant, Math.min(2, tod))
    })
  }

  updateDistantHills(p) {
    const W = this.scale.width, H = this.scale.height
    const camX = this.cameras.main.scrollX
    const g    = this.hillsGfx
    g.clear()

    if (COAST_END + 400 - camX < 0) return

    const hc = this.getTerrainConfig().hillColors
    const [hR, hG, hB] = this.lerpKey(hc, p)
    const hillColor = this.rgb(hR, hG, hB)
    const ox  = camX * 0.3
    const baseY = H - 70

    g.fillStyle(hillColor, 0.65)
    const pts = [
      [0,baseY-55],[120,baseY-90],[280,baseY-70],[450,baseY-105],
      [620,baseY-80],[800,baseY-60],[960,baseY-95],[1100,baseY-65],[1200,baseY-55]
    ]
    g.beginPath()
    g.moveTo(pts[0][0] - ox % 1200, pts[0][1])
    for (let i = 1; i < pts.length; i++) {
      const px = pts[i-1][0] - ox % 1200, py = pts[i-1][1]
      const hx = pts[i][0]   - ox % 1200, hy = pts[i][1]
      g.lineTo((px + hx) / 2, (py + hy) / 2)
    }
    g.lineTo(W, baseY); g.lineTo(0, baseY); g.closePath(); g.fillPath()

    const hillColor2 = this.rgb(this.lerp(hR,hR+15,0.5), this.lerp(hG,hG+20,0.5), hB)
    const ox2 = camX * 0.15
    g.fillStyle(hillColor2, 0.45)
    const pts2 = [
      [60,baseY-40],[200,baseY-65],[380,baseY-50],[550,baseY-78],
      [720,baseY-55],[900,baseY-42],[1100,baseY-60],[1200,baseY-40]
    ]
    g.beginPath()
    g.moveTo(pts2[0][0] - ox2 % 1200, pts2[0][1])
    for (let i = 1; i < pts2.length; i++) g.lineTo(pts2[i][0] - ox2 % 1200, pts2[i][1])
    g.lineTo(W, baseY); g.lineTo(0, baseY); g.closePath(); g.fillPath()
  }

  updateOcean(p) {
    const H = this.scale.height, W = this.scale.width
    const camX = this.cameras.main.scrollX
    const oc   = this.getOceanColors()

    const [r, g, b] = this.lerpKey(oc, p)
    this.oceanRect.setFillStyle(this.rgb(r, g, b))

    const oL = Math.max(0, COAST_END - camX)
    const oR = Math.min(W, OCEAN_END - camX)
    this.oceanDepthGfx.clear()
    if (oR <= oL) return

    const surfaceY = H - 70
    const darkR = Math.max(0, r - 25), darkG = Math.max(0, g - 30), darkB = Math.max(0, b - 20)
    this.oceanDepthGfx.fillGradientStyle(
      this.rgb(r + 18, g + 22, b + 18), this.rgb(r + 18, g + 22, b + 18),
      this.rgb(darkR, darkG, darkB),     this.rgb(darkR, darkG, darkB), 0.55
    )
    this.oceanDepthGfx.fillRect(oL, surfaceY, oR - oL, H - surfaceY)
  }

  updateWaves(time, p) {
    const H = this.scale.height, W = this.scale.width
    const camX = this.cameras.main.scrollX
    const oL = Math.max(0, COAST_END - camX)
    const oR = Math.min(W, OCEAN_END - camX)

    this.wavesGfx.clear()
    if (oR <= oL || this.player.x < LAND_END + 50) return

    const oc = this.getOceanColors()
    const [r, g, b] = this.lerpKey(oc, p)

    const wb = (ch, add) => Math.min(255, ch + add)

    this.wavesGfx.lineStyle(1, this.rgb(wb(r,60), wb(g,45), wb(b,30)), 0.22)
    for (let wx = oL; wx < oR; wx += 22) {
      const wy = H - 58 + Math.sin((wx + camX + time * 0.09) * 0.06) * 3
      this.wavesGfx.beginPath(); this.wavesGfx.moveTo(wx, wy); this.wavesGfx.lineTo(wx + 11, wy - 2); this.wavesGfx.strokePath()
    }
    this.wavesGfx.lineStyle(1.5, this.rgb(wb(r,40), wb(g,30), wb(b,20)), 0.32)
    for (let wx = oL; wx < oR; wx += 36) {
      const wy = H - 56 + Math.sin((wx + camX + time * 0.06) * 0.042) * 4
      this.wavesGfx.beginPath(); this.wavesGfx.moveTo(wx, wy); this.wavesGfx.lineTo(wx + 18, wy - 3); this.wavesGfx.strokePath()
    }
    this.wavesGfx.lineStyle(2, this.rgb(wb(r,80), wb(g,60), wb(b,45)), 0.45)
    for (let wx = oL; wx < oR; wx += 55) {
      const wy = H - 53 + Math.sin((wx + camX * 0.7 + time * 0.04) * 0.028) * 6
      this.wavesGfx.beginPath(); this.wavesGfx.moveTo(wx, wy); this.wavesGfx.lineTo(wx + 28, wy - 4); this.wavesGfx.strokePath()
    }

    if (p < 0.72) {
      const reflectAlpha = p < 0.62 ? 0.18 : (0.72 - p) / 0.1 * 0.18
      const shimmerW = 180 + Math.sin(time * 0.003) * 30
      const shimmerX = Math.max(oL, Math.min(oR - shimmerW, this.sunReflectX - shimmerW / 2))
      this.wavesGfx.fillGradientStyle(
        this.rgb(255, 255, 200), this.rgb(255, 255, 200),
        this.rgb(r + 30, g + 20, b + 10), this.rgb(r + 30, g + 20, b + 10), reflectAlpha
      )
      this.wavesGfx.fillRect(shimmerX, H - 70, shimmerW, 68)
    } else if (p > 0.6) {
      const moonAlpha = Math.min(0.12, (p - 0.6) / 0.3 * 0.12)
      const mx2 = Math.max(oL, Math.min(oR - 80, this.moon.x - 40))
      this.wavesGfx.fillStyle(0xddeeff, moonAlpha)
      this.wavesGfx.fillRect(mx2, H - 70, 80, 68)
    }
  }

  updatePlayer(delta) {
    const spd  = 80 + this.birdData.speed   * 20
    const vspd = 60 + this.birdData.agility * 18
    const left  = this.cursors.left.isDown  || this.wasd.A.isDown || this.touch.left
    const right = this.cursors.right.isDown || this.wasd.D.isDown || this.touch.right
    const up    = this.cursors.up.isDown    || this.wasd.W.isDown || this.touch.up
    const down  = this.cursors.down.isDown  || this.wasd.S.isDown || this.touch.down

    this.player.setVelocity(
      right ? spd : left ? -spd * 0.55 : 0,
      up ? -vspd : down ? vspd * 0.8 : 0
    )
    if (left)       this.player.setFlipX(true)
    else if (right) this.player.setFlipX(false)

    this.flapTimer += delta
    if (this.flapTimer > 160) {
      this.flapTimer = 0; this.wingDown = !this.wingDown
      this.player.setTexture(this.wingDown ? 'bird_down' : 'bird_up')
      if (left || right || up || down) playFlap()
    }
    this.player.setAlpha(this.invincible ? (Math.sin(Date.now() / 55) > 0 ? 1 : 0.25) : 1)
  }

  updateHunters() {
    const H = this.scale.height
    this.hunterData.forEach(h => {
      h.timer++
      if (h.timer >= h.interval && Math.abs(this.player.x - h.x) < 650) {
        h.timer = 0
        const b = this.bullets.create(h.x, H - 100, 'bullet').setDepth(9)
        b.body.setAllowGravity(false); b.setVelocityY(-320)
      }
    })
    this.bullets.getChildren().forEach(b => { if (b.y < -30) b.destroy() })
  }

  updateEnemies() {
    const H = this.scale.height
    this.enemies.getChildren().forEach(e => {
      if (!e.isShark) return
      if (e.x >= OCEAN_END - 40) { e.x = OCEAN_END - 40; e.setVelocityX(-Math.abs(e.body.velocity.x)) }
      if (e.x <= e.minX) e.setVelocityX(Math.abs(e.body.velocity.x))
      if (e.x >= e.maxX) e.setVelocityX(-Math.abs(e.body.velocity.x))
      e.setFlipX(e.body.velocity.x < 0)
    })

    this.whaleData.forEach(wd => {
      if (wd.active) return
      wd.sprite.y = H + 80; wd.timer--
      if (wd.timer <= 0 && Math.abs(this.player.x - wd.baseX) < 700) {
        wd.active = true
        wd.sprite.setPosition(wd.baseX, H + 80)
        this.tweens.add({
          targets: wd.sprite, y: H - 200, duration: 900, ease: 'Sine.easeOut',
          yoyo: true, hold: 300,
          onComplete: () => { wd.active = false; wd.sprite.y = H + 80; wd.timer = Phaser.Math.Between(400, 700) }
        })
      }
    })

    this.hawkTimer--
    if (this.hawkTimer <= 0 && this.player.x > COAST_END) {
      this.hawkTimer = this.hawkInterval
      const H2 = this.scale.height
      const e  = this.enemies.create(this.cameras.main.scrollX + 860, Phaser.Math.Between(70, H2 - 160), 'hawk').setDepth(9)
      e.body.setAllowGravity(false); e.body.setSize(38, 18); e.isEnemyBird = true
      e.setFlipX(true); e.setVelocityX(Phaser.Math.Between(-200, -140)); e.setVelocityY(Phaser.Math.Between(-30, 30))
    }
    this.enemies.getChildren().forEach(e => {
      if (e.isEnemyBird && e.x < this.cameras.main.scrollX - 120) e.destroy()
    })
  }

  updateUI(p) {
    this.progressFill.width = p * 280
    this.progressFill.setFillStyle(p < 0.33 ? 0x4CAF50 : p < 0.66 ? 0xFF9800 : 0x7B1FA2)
    this.hearts.forEach((h, i) => h.setAlpha(i < this.lives ? 1 : 0.18))
  }

  checkSection(p) {
    const x = this.player.x
    const s = x < LAND_END  ? 'Northern Forest — watch for hunters!'
            : x < COAST_END ? 'Coastal Wetlands'
            : x < 3000      ? 'Open Ocean'
            : x < 5000      ? 'Mid-Migration'
            : x < OCEAN_END ? 'Southern Waters'
            :                 'Island in sight!'
    if (s !== this.lastSection) { this.lastSection = s; this.showLabel(s) }
  }

  checkWin() {
    if (this.player.x < WIN_X) return
    this.levelComplete = true; this.player.setVelocity(0, 0)

    const worldId   = this.getWorldId()
    const worldNum  = this.getWorldNum()
    const levelNum  = this.getLevelNum()
    const nextScene = this.getNextScene()
    const isLastInWorld = nextScene === null
    const isLastWorld   = isLastInWorld && worldId === 'w3'

    completeLevel(worldId, levelNum)
    if (isLastInWorld) {
      const nextWorldId = { w1: 'w2', w2: 'w3', w3: null }[worldId]
      if (nextWorldId) unlockWorld(nextWorldId)
    }

    const totalCoins = addCoins(this.sessionCoins); this.sessionCoins = 0
    playWin()

    const W = this.scale.width, H = this.scale.height
    const ov = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0).setScrollFactor(0).setDepth(30)
    this.tweens.add({ targets: ov, alpha: 0.55, duration: 700 })

    const titleText = isLastWorld
      ? '🎉  Migration Complete!  🎉'
      : isLastInWorld
        ? `🌍  World ${worldNum} Complete!`
        : `🌴  Level ${levelNum} Complete!`

    const subText = isLastWorld
      ? `${this.birdData.name} completed the full migration!`
      : isLastInWorld
        ? `World ${worldNum + 1} is now unlocked!`
        : `${this.birdData.name} pushes on to Level ${levelNum + 1}!`

    this.add.text(W/2, H/2 - 78, titleText, {
      fontSize: '36px', fontStyle: 'bold', color: '#FFD700', stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31)

    this.add.text(W/2, H/2 - 28, subText, {
      fontSize: '16px', color: '#ffffff', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31)

    this.add.text(W/2, H/2 + 10, `🪙 ${totalCoins} total coins`, {
      fontSize: '14px', color: '#FFD700', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31)

    let btnY = H/2 + 52

    if (!isLastInWorld) {
      this.makeButton(W/2, btnY, `[ Continue → Level ${levelNum + 1} ]`, () => {
        this.cameras.main.fadeOut(400)
        this.time.delayedCall(400, () => this.scene.start(nextScene, { bird: this.birdData }))
      })
      btnY += 40
    }

    this.makeButton(W/2, btnY, '[ World Map ]', () => {
      this.cameras.main.fadeOut(400)
      this.time.delayedCall(400, () => this.scene.start('WorldSelectScene', { bird: this.birdData }))
    })
    btnY += 40

    this.makeButton(W/2, btnY, '[ Choose Bird ]', () => {
      this.cameras.main.fadeOut(400)
      this.time.delayedCall(400, () => this.scene.start('BirdSelectScene'))
    })
  }

  takeDamage() {
    if (this.invincible) return
    playHurt()
    this.invincible = true; this.lives--
    this.cameras.main.shake(300, 0.012)
    this.cameras.main.flash(250, 255, 0, 0, false)
    if (this.lives <= 0) { this.triggerGameOver(); return }
    this.time.delayedCall(2200, () => { this.invincible = false; this.player.setAlpha(1) })
  }

  triggerGameOver() {
    this.gameOver = true; this.player.setVelocity(0, 0)
    const W = this.scale.width, H = this.scale.height
    const ov = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0).setScrollFactor(0).setDepth(30)
    this.tweens.add({ targets: ov, alpha: 0.68, duration: 600 })
    this.add.text(W/2, H/2 - 65, 'Migration Failed', {
      fontSize: '38px', fontStyle: 'bold', color: '#ff4444', stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31)
    this.add.text(W/2, H/2 - 14, `${this.birdData.name} didn't make it south...`, {
      fontSize: '17px', color: '#cccccc', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31)
    this.makeButton(W/2 - 105, H/2 + 70, '[ Retry ]', () => {
      this.cameras.main.fadeOut(400); this.time.delayedCall(400, () => this.scene.restart())
    })
    this.makeButton(W/2 + 105, H/2 + 70, '[ World Map ]', () => {
      this.cameras.main.fadeOut(400)
      this.time.delayedCall(400, () => this.scene.start('WorldSelectScene', { bird: this.birdData }))
    })
  }

  makeButton(x, y, label, fn) {
    const btn = this.add.text(x, y, label, { fontSize: '22px', color: '#87CEEB' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(31).setInteractive({ cursor: 'pointer' })
    btn.on('pointerover', () => btn.setColor('#ffffff'))
    btn.on('pointerout',  () => btn.setColor('#87CEEB'))
    btn.on('pointerdown', fn)
  }
}
