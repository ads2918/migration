import Phaser from 'phaser'
import { loadState, isWorldUnlocked, getWorldProgress } from '../gameState.js'
import { playSelect } from '../sounds.js'

const WORLDS = [
  {
    id: 'w1', num: 1,
    name: 'World 1',
    subtitle: 'Arctic Journey',
    desc: 'Fly south through forests,\ncoasts & open ocean.',
    firstLevel: 'Level1Scene',
    cardColor: 0x0d3a6e,
    borderColor: 0x2980b9,
    glowColor: 0x5dade2,
    icon: '🌊',
    difficulty: 'Beginner'
  },
  {
    id: 'w2', num: 2,
    name: 'World 2',
    subtitle: 'Desert Crossing',
    desc: 'Brave scorching sands\n& fierce desert winds.',
    firstLevel: 'DesertLevel1Scene',
    cardColor: 0x5a2d05,
    borderColor: 0xd4740a,
    glowColor: 0xf39c12,
    icon: '🏜',
    difficulty: 'Harder'
  },
  {
    id: 'w3', num: 3,
    name: 'World 3',
    subtitle: 'Burning Forest',
    desc: 'Survive raging wildfires\nin the ancient forest.',
    firstLevel: 'ForestLevel1Scene',
    cardColor: 0x4a1205,
    borderColor: 0xc0392b,
    glowColor: 0xe74c3c,
    icon: '🔥',
    difficulty: 'Hardest'
  }
]

export default class WorldSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'WorldSelectScene' }) }

  init(data) {
    this.birdData = data.bird
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height
    this.state = loadState()

    this._drawBackground(W, H)
    this._drawTitle(W)
    this._drawCoins(W)
    this._drawBirdBadge()
    this._drawWorldCards(W, H)
    this._drawFooter(W, H)
    this._startAnimations(W, H)
  }

  _drawBackground(W, H) {
    const sky = this.add.graphics()
    sky.fillGradientStyle(0x050e1a, 0x050e1a, 0x0d2a5a, 0x0d2a5a, 1)
    sky.fillRect(0, 0, W, H * 0.6)
    sky.fillGradientStyle(0x0d2a5a, 0x0d2a5a, 0x1a5580, 0x1a5580, 1)
    sky.fillRect(0, H * 0.6, W, H * 0.28)
    sky.fillGradientStyle(0x1a5580, 0x1a5580, 0x3a8a70, 0x3a8a70, 1)
    sky.fillRect(0, H * 0.88, W, H * 0.12)

    // Stars
    for (let i = 0; i < 60; i++) {
      const sx = Phaser.Math.Between(0, W)
      const sy = Phaser.Math.Between(0, H * 0.55)
      const sr = Phaser.Math.FloatBetween(0.5, 1.8)
      this.add.circle(sx, sy, sr, 0xffffff, Phaser.Math.FloatBetween(0.2, 0.9))
    }

    // Ground silhouette
    const g = this.add.graphics()
    g.fillStyle(0x1a3a10, 0.8)
    g.beginPath(); g.moveTo(0, H - 45)
    ;[[0,H-65],[80,H-90],[180,H-75],[300,H-100],[440,H-82],[580,H-95],[700,H-72],[800,H-60]]
      .forEach(([gx, gy]) => g.lineTo(gx, gy))
    g.lineTo(W, H - 45); g.closePath(); g.fillPath()
    g.fillStyle(0x2d5a1b); g.fillRect(0, H - 45, W, 45)
    g.fillStyle(0x224415, 0.8); g.fillRect(0, H - 18, W, 18)
    ;[25, 70, 120, 680, 730, 775].forEach(x => {
      const h = Phaser.Math.Between(32, 58)
      g.fillStyle(0x173a0a)
      g.fillTriangle(x, H - 45 - h, x - 14, H - 45, x + 14, H - 45)
      g.fillRect(x - 3, H - 45, 6, 8)
    })

    // Animated birds & clouds
    this.bgBirds = []
    for (let i = 0; i < 12; i++) {
      const bg = this.add.graphics()
      this.bgBirds.push({ gfx: bg, x: Phaser.Math.Between(-60, W + 60), y: Phaser.Math.Between(40, 180), speed: Phaser.Math.FloatBetween(0.35, 0.9) })
    }
    this.clouds = []
    for (let i = 0; i < 4; i++) {
      const cg = this.add.graphics()
      this.clouds.push({ gfx: cg, x: i * 220 + Phaser.Math.Between(0, 80), y: Phaser.Math.Between(28, 100), speed: Phaser.Math.FloatBetween(0.18, 0.45) })
    }
  }

  _drawTitle(W) {
    this.add.text(W / 2, 32, 'MIGRATION', {
      fontSize: '44px', fontFamily: 'Georgia, serif', color: '#ffffff',
      stroke: '#0a2040', strokeThickness: 6
    }).setOrigin(0.5)
    this.add.text(W / 2, 70, 'Choose your world', {
      fontSize: '14px', fontFamily: 'Georgia, serif', color: '#88bbdd', fontStyle: 'italic'
    }).setOrigin(0.5)
  }

  _drawCoins(W) {
    this.add.text(W - 14, 14, `🪙 ${this.state.coins}`, {
      fontSize: '16px', color: '#FFD700', stroke: '#000', strokeThickness: 3
    }).setOrigin(1, 0)
  }

  _drawBirdBadge() {
    if (!this.birdData) return
    this.add.text(14, 14, `Flying as: ${this.birdData.name}`, {
      fontSize: '11px', color: '#aaccee', stroke: '#000', strokeThickness: 2
    }).setOrigin(0, 0)
  }

  _drawWorldCards(W, H) {
    const cardW = 195, cardH = 260
    const xs = [W * 0.2, W * 0.5, W * 0.8]
    const cardY = H / 2 - 10

    WORLDS.forEach((world, i) => {
      const cx = xs[i]
      const unlocked = isWorldUnlocked(world.id)
      const progress = getWorldProgress(world.id)
      this._buildWorldCard(cx, cardY, cardW, cardH, world, unlocked, progress)
    })
  }

  _buildWorldCard(cx, cy, cw, ch, world, unlocked, progress) {
    const left = cx - cw / 2, top = cy - ch / 2

    const bg = this.add.graphics()
    const draw = (hover) => {
      bg.clear()
      bg.fillStyle(world.cardColor, hover && unlocked ? 0.95 : 0.82)
      bg.fillRoundedRect(left, top, cw, ch, 14)
      bg.lineStyle(hover && unlocked ? 3 : 1.5, hover && unlocked ? world.glowColor : world.borderColor, 1)
      bg.strokeRoundedRect(left, top, cw, ch, 14)
      if (hover && unlocked) {
        bg.lineStyle(8, world.glowColor, 0.18)
        bg.strokeRoundedRect(left - 2, top - 2, cw + 4, ch + 4, 16)
      }
    }
    draw(false)

    // World number + name
    this.add.text(cx, top + 24, world.name, {
      fontSize: '20px', fontFamily: 'Georgia', fontStyle: 'bold', color: '#ffffff',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5)

    // Subtitle
    this.add.text(cx, top + 50, world.subtitle, {
      fontSize: '13px', fontFamily: 'Georgia', fontStyle: 'italic',
      color: unlocked ? '#f0c070' : '#607080'
    }).setOrigin(0.5)

    // Divider
    const dg = this.add.graphics()
    dg.lineStyle(1, world.borderColor, 0.5)
    dg.beginPath(); dg.moveTo(left + 16, top + 66); dg.lineTo(left + cw - 16, top + 66); dg.strokePath()

    // Description
    this.add.text(cx, top + 90, world.desc, {
      fontSize: '11px', color: unlocked ? '#c8d8e8' : '#506070',
      align: 'center', lineSpacing: 5
    }).setOrigin(0.5)

    // Difficulty badge
    this.add.text(cx, top + 132, world.difficulty, {
      fontSize: '11px', color: unlocked ? '#88ffcc' : '#446655',
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5)

    // Level progress dots
    for (let lvl = 1; lvl <= 3; lvl++) {
      const dx = cx - 22 + (lvl - 1) * 22
      const dy = top + 160
      const done = progress >= lvl
      const available = unlocked && progress >= lvl - 1
      const dotColor = done ? 0xFFD700 : available ? 0x5599cc : 0x334455
      const dotAlpha = available ? 1 : 0.45
      const dotG = this.add.graphics()
      dotG.fillStyle(dotColor, dotAlpha); dotG.fillCircle(dx, dy, 8)
      dotG.lineStyle(1.5, 0x000000, 0.4); dotG.strokeCircle(dx, dy, 8)
      if (done) this.add.text(dx, dy, '✓', { fontSize: '9px', color: '#000' }).setOrigin(0.5, 0.5)
      else this.add.text(dx, dy, `${lvl}`, { fontSize: '9px', color: done || available ? '#ffffff' : '#445566' }).setOrigin(0.5, 0.5)
      // Connector
      if (lvl < 3) {
        const lg = this.add.graphics()
        lg.lineStyle(1.5, done && progress >= lvl + 1 ? 0xFFD700 : 0x334466, 0.6)
        lg.beginPath(); lg.moveTo(dx + 8, dy); lg.lineTo(dx + 14, dy); lg.strokePath()
      }
    }

    if (unlocked) {
      // "Play" label
      this.add.text(cx, top + 195, `[ Play → ]`, {
        fontSize: '15px', color: world.glowColor === 0x5dade2 ? '#5dade2' : world.glowColor === 0xf39c12 ? '#f39c12' : '#e74c3c',
        stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5)
    } else {
      this.add.text(cx, top + 186, '🔒', { fontSize: '26px' }).setOrigin(0.5)
      this.add.text(cx, top + 212, 'Complete previous\nworld to unlock', {
        fontSize: '10px', color: '#557788', align: 'center', lineSpacing: 3
      }).setOrigin(0.5)
    }

    const hit = this.add.rectangle(cx, cy, cw, ch, 0, 0).setInteractive({ cursor: unlocked ? 'pointer' : 'default' })
    hit.on('pointerover', () => { if (unlocked) draw(true) })
    hit.on('pointerout',  () => draw(false))
    if (unlocked) {
      hit.on('pointerdown', () => {
        playSelect()
        this.cameras.main.fadeOut(350, 0, 0, 0)
        this.time.delayedCall(350, () => this.scene.start('LevelSelectScene', {
          bird: this.birdData, worldId: world.id
        }))
      })
    }
  }

  _drawFooter(W, H) {
    const back = this.add.text(W / 2, H - 18, '[ ← Choose Bird ]', {
      fontSize: '13px', color: '#6699bb', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ cursor: 'pointer' })
    back.on('pointerover', () => back.setColor('#aaccee'))
    back.on('pointerout',  () => back.setColor('#6699bb'))
    back.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0)
      this.time.delayedCall(300, () => this.scene.start('BirdSelectScene'))
    })
  }

  _startAnimations(W, H) {
    this.cameras.main.fadeIn(500)
  }

  _drawBgBird(g, x, y) {
    g.clear(); g.lineStyle(1.5, 0xaaccee, 0.45)
    g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x, y - 4); g.lineTo(x + 8, y); g.strokePath()
  }

  _drawCloud(g, x, y) {
    g.clear()
    g.fillStyle(0x223355, 0.2); g.fillEllipse(x + 20, y + 13, 68, 18); g.fillEllipse(x + 52, y + 10, 42, 13)
    g.fillStyle(0xbbd8ee, 0.55)
    g.fillCircle(x, y, 20); g.fillCircle(x + 26, y - 9, 17); g.fillCircle(x + 48, y + 2, 18)
    g.fillCircle(x + 22, y + 11, 15)
    g.fillStyle(0xddeeff, 0.7)
    g.fillCircle(x + 3, y - 4, 12); g.fillCircle(x + 28, y - 13, 10); g.fillCircle(x + 49, y - 3, 11)
  }

  update() {
    this.bgBirds.forEach(b => {
      b.x += b.speed; if (b.x > 860) b.x = -50; this._drawBgBird(b.gfx, b.x, b.y)
    })
    this.clouds.forEach(c => {
      c.x += c.speed; if (c.x > 860) c.x = -80; this._drawCloud(c.gfx, c.x, c.y)
    })
  }
}
