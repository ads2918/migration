import Phaser from 'phaser'
import { getBirdBlobURL } from '../birdSprites.js'
import { loadState, spendCoins, unlockBird } from '../gameState.js'
import { playSelect, playUnlock } from '../sounds.js'

const ALL_BIRDS = [
  {
    id: 'tern', name: 'Arctic Tern', latin: 'Sterna paradisaea',
    desc: 'World record migrator.\nSwift & aerodynamic.',
    speed: 9, stamina: 5, agility: 8, cost: 0
  },
  {
    id: 'goose', name: 'Canada Goose', latin: 'Branta canadensis',
    desc: 'Powerful & enduring.\nThe classic migrator.',
    speed: 6, stamina: 9, agility: 5, cost: 0
  },
  {
    id: 'hummingbird', name: 'Ruby Hummingbird', latin: 'Archilochus colubris',
    desc: 'Tiny but incredible.\nUltra-fast & nimble.',
    speed: 10, stamina: 3, agility: 10, cost: 0
  },
  {
    id: 'crane', name: 'Whooping Crane', latin: 'Grus americana',
    desc: 'Graceful giant.\nUltra-endurance flier.',
    speed: 5, stamina: 10, agility: 4, cost: 25
  },
  {
    id: 'osprey', name: 'Osprey', latin: 'Pandion haliaetus',
    desc: 'The fish hawk.\nWell-rounded migrator.',
    speed: 7, stamina: 8, agility: 7, cost: 50
  },
  {
    id: 'falcon', name: 'Peregrine Falcon', latin: 'Falco peregrinus',
    desc: 'Fastest animal alive.\nMaster of the sky.',
    speed: 10, stamina: 6, agility: 10, cost: 90
  }
]

export default class BirdSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BirdSelectScene' })
  }

  preload() {
    const blobURLs = []
    ALL_BIRDS.forEach(({ id }) => {
      const key = `portrait_${id}`
      if (!this.textures.exists(key)) {
        const url = getBirdBlobURL(id, false)
        blobURLs.push(url)
        this.load.svg(key, url, { width: 160, height: 80 })
      }
    })
    this.events.once('create', () => blobURLs.forEach(u => URL.revokeObjectURL(u)))
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height
    this.state = loadState()

    // Sky gradient
    const sky = this.add.graphics()
    sky.fillGradientStyle(0x0d2a5a, 0x0d2a5a, 0x1a6aaa, 0x1a6aaa, 1)
    sky.fillRect(0, 0, W, H * 0.55)
    sky.fillGradientStyle(0x1a6aaa, 0x1a6aaa, 0x7ec8e3, 0x7ec8e3, 1)
    sky.fillRect(0, H * 0.55, W, H * 0.3)
    sky.fillStyle(0xc8e8f8, 0.18)
    sky.fillRect(0, H * 0.78, W, H * 0.08)

    // Ground silhouette
    const ground = this.add.graphics()
    ground.fillStyle(0x2a4a1a, 0.7)
    ground.beginPath()
    ground.moveTo(0, H - 55)
    ;[[0,H-80],[90,H-110],[220,H-95],[360,H-120],[500,H-100],[640,H-115],[780,H-90],[800,H-80]]
      .forEach(([gx, gy]) => ground.lineTo(gx, gy))
    ground.lineTo(W, H - 55); ground.closePath(); ground.fillPath()
    ground.fillStyle(0x2d5a1b); ground.fillRect(0, H - 55, W, 55)
    ground.fillStyle(0x224415, 0.8); ground.fillRect(0, H - 22, W, 22)
    ;[30, 80, 130, 185, 620, 670, 720, 762].forEach(x => {
      const h = Phaser.Math.Between(40, 72)
      ground.fillStyle(0x1a3d0f)
      ground.fillTriangle(x, H - 55 - h, x - 18, H - 55, x + 18, H - 55)
      ground.fillRect(x - 3, H - 55, 7, 10)
    })

    // Animated bg birds
    this.bgBirds = []
    for (let i = 0; i < 14; i++) {
      const g = this.add.graphics()
      this.bgBirds.push({ gfx: g, x: Phaser.Math.Between(-100, W + 100), y: Phaser.Math.Between(55, 200), speed: Phaser.Math.FloatBetween(0.4, 1.1) })
    }

    // Clouds
    this.clouds = []
    for (let i = 0; i < 5; i++) {
      const g = this.add.graphics()
      this.clouds.push({ gfx: g, x: i * 190 + Phaser.Math.Between(0, 80), y: Phaser.Math.Between(30, 110), speed: Phaser.Math.FloatBetween(0.2, 0.55) })
    }

    this.add.text(W / 2, 34, 'MIGRATION', {
      fontSize: '42px', fontFamily: 'Georgia, serif', color: '#ffffff',
      stroke: '#1a3a5c', strokeThickness: 6
    }).setOrigin(0.5)

    this.coinText = this.add.text(W - 14, 14, `🪙 ${this.state.coins}`, {
      fontSize: '16px', color: '#FFD700', stroke: '#000', strokeThickness: 3
    }).setOrigin(1, 0)

    this.add.text(W / 2, 68, 'A great journey awaits. Choose your bird wisely.', {
      fontSize: '13px', fontFamily: 'Georgia, serif', color: '#d4eaf7', fontStyle: 'italic'
    }).setOrigin(0.5)

    this.add.text(W / 2, 88, '— DEFAULT BIRDS —', {
      fontSize: '11px', color: '#aaccee', letterSpacing: 3
    }).setOrigin(0.5)

    this.add.text(W / 2, 286, '— UNLOCK WITH COINS —', {
      fontSize: '11px', color: '#ffdd88', letterSpacing: 3
    }).setOrigin(0.5)

    this.feedbackText = this.add.text(W / 2, 476, '', {
      fontSize: '13px', color: '#ff8888', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5)

    ;[W * 0.2, W * 0.5, W * 0.8].forEach((x, i) => this.buildCard(x, H * 0.38, ALL_BIRDS[i], true))
    ;[160, 400, 640].forEach((x, i) => {
      const bird = ALL_BIRDS[i + 3]
      const unlocked = this.state.unlocked.includes(bird.id)
      this.buildCard([W * 0.2, W * 0.5, W * 0.8][i], H * 0.76, bird, unlocked)
    })

    this.add.text(W / 2, H - 10, 'Arrow Keys / WASD  •  Touch: drag joystick', {
      fontSize: '11px', color: '#aaccee', fontStyle: 'italic'
    }).setOrigin(0.5)
  }

  drawBgBird(g, x, y) {
    g.clear()
    g.lineStyle(1.5, 0xddeeff, 0.55)
    g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x, y - 4); g.lineTo(x + 8, y); g.strokePath()
  }

  drawCloud(g, x, y) {
    g.clear()
    g.fillStyle(0x6688aa, 0.22)
    g.fillEllipse(x + 20, y + 13, 68, 18); g.fillEllipse(x + 52, y + 10, 42, 13)
    g.fillStyle(0xddeeff, 0.75)
    g.fillCircle(x, y, 22); g.fillCircle(x + 27, y - 10, 18)
    g.fillCircle(x + 50, y + 2, 20); g.fillCircle(x + 24, y + 12, 17)
    g.fillStyle(0xffffff, 0.92)
    g.fillCircle(x + 3, y - 5, 13); g.fillCircle(x + 28, y - 14, 11); g.fillCircle(x + 51, y - 4, 12)
  }

  buildCard(x, y, bird, isUnlocked) {
    const cw = 198, ch = 120
    const cx = x - cw / 2, cy = y - ch / 2

    const bg = this.add.graphics()
    const draw = (hover) => {
      bg.clear()
      if (!isUnlocked) {
        bg.fillStyle(0x1a2a3a, hover ? 0.88 : 0.75)
      } else {
        bg.fillStyle(hover ? 0xe8f4fd : 0xf0f8ff, hover ? 0.96 : 0.88)
      }
      bg.fillRoundedRect(cx, cy, cw, ch, 10)
      const borderColor = !isUnlocked ? 0x445566 : hover ? 0x2980b9 : 0x90b4ce
      bg.lineStyle(hover ? 3 : 1.5, borderColor, 1)
      bg.strokeRoundedRect(cx, cy, cw, ch, 10)
    }
    draw(false)

    // Portrait — scaled down to fit compact card
    const portrait = this.add.image(x, y - 28, `portrait_${bird.id}`).setScale(0.55)
    if (!isUnlocked) portrait.setTint(0x334455).setAlpha(0.7)

    // Name
    const nameColor = isUnlocked ? '#1a3a5c' : '#7a9aaa'
    this.add.text(x, y + 10, bird.name, {
      fontSize: '12px', fontFamily: 'Georgia', fontStyle: 'bold', color: nameColor
    }).setOrigin(0.5)

    this.add.text(x, y + 23, bird.latin, {
      fontSize: '9px', fontFamily: 'Georgia', fontStyle: 'italic', color: isUnlocked ? '#7a9ab0' : '#4a6a70'
    }).setOrigin(0.5)

    if (isUnlocked) {
      this.addStatBar(x - 78, y + 35, 'Speed',   bird.speed,   0xe74c3c)
      this.addStatBar(x - 78, y + 47, 'Stamina', bird.stamina, 0x27ae60)
      this.addStatBar(x - 78, y + 59, 'Agility', bird.agility, 0x3498db)
    } else {
      this.add.text(x, y + 18, '🔒', { fontSize: '18px' }).setOrigin(0.5)
      this.add.text(x, y + 40, `🪙 ${bird.cost} coins`, {
        fontSize: '12px', color: '#FFD700', stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5)
    }

    const hit = this.add.rectangle(x, y, cw, ch, 0, 0).setInteractive({ cursor: 'pointer' })
    hit.on('pointerover', () => draw(true))
    hit.on('pointerout',  () => draw(false))

    if (isUnlocked) {
      hit.on('pointerdown', () => {
        playSelect()
        this.cameras.main.fadeOut(350, 0, 0, 0)
        this.time.delayedCall(350, () => this.scene.start('WorldSelectScene', { bird }))
      })
    } else {
      hit.on('pointerdown', () => this.tryUnlock(bird))
    }
  }

  tryUnlock(bird) {
    this.state = loadState()
    if (this.state.coins < bird.cost) {
      const need = bird.cost - this.state.coins
      this.showFeedback(`Need ${need} more 🪙 coins to unlock ${bird.name}!`)
      return
    }
    this.showConfirm(bird)
  }

  showConfirm(bird) {
    const W = this.scale.width
    const H = this.scale.height
    const overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0.65)
    overlay.fillRect(0, 0, W, H)

    const panel = this.add.graphics()
    panel.fillStyle(0x0d2040, 0.97)
    panel.fillRoundedRect(W / 2 - 140, H / 2 - 65, 280, 130, 14)
    panel.lineStyle(2, 0x3a8aaa)
    panel.strokeRoundedRect(W / 2 - 140, H / 2 - 65, 280, 130, 14)

    this.add.text(W / 2, H / 2 - 35, `Unlock ${bird.name}?`, {
      fontSize: '17px', fontFamily: 'Georgia', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5)
    this.add.text(W / 2, H / 2 - 8, `Cost: 🪙 ${bird.cost} coins`, {
      fontSize: '14px', color: '#FFD700'
    }).setOrigin(0.5)

    const confirmGroup = [overlay, panel]

    const yesBtn = this.add.text(W / 2 - 56, H / 2 + 25, '[ Unlock ]', {
      fontSize: '16px', color: '#44ff88', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ cursor: 'pointer' })
    yesBtn.on('pointerover', () => yesBtn.setColor('#aaffcc'))
    yesBtn.on('pointerout',  () => yesBtn.setColor('#44ff88'))
    yesBtn.on('pointerdown', () => {
      confirmGroup.forEach(o => o.destroy())
      yesBtn.destroy(); noBtn.destroy()
      confirmText.destroy()
      spendCoins(bird.cost)
      unlockBird(bird.id)
      playUnlock()
      this.showFeedback(`${bird.name} unlocked! 🎉`)
      this.time.delayedCall(600, () => this.scene.restart())
    })

    const noBtn = this.add.text(W / 2 + 56, H / 2 + 25, '[ Cancel ]', {
      fontSize: '16px', color: '#ff7777', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ cursor: 'pointer' })
    noBtn.on('pointerover', () => noBtn.setColor('#ffaaaa'))
    noBtn.on('pointerout',  () => noBtn.setColor('#ff7777'))
    noBtn.on('pointerdown', () => {
      confirmGroup.forEach(o => o.destroy())
      yesBtn.destroy(); noBtn.destroy()
      confirmText.destroy()
    })

    const confirmText = this.add.text(0, 0, '') // placeholder to track in closure
    confirmGroup.push(confirmText)
  }

  showFeedback(msg) {
    this.feedbackText.setText(msg).setAlpha(1)
    this.tweens.killTweensOf(this.feedbackText)
    this.tweens.add({ targets: this.feedbackText, alpha: 0, duration: 300, delay: 2200 })
  }

  addStatBar(x, y, label, val, color) {
    this.add.text(x, y, label, { fontSize: '10px', color: '#445566' })
    const g = this.add.graphics()
    g.fillStyle(0xdddddd); g.fillRoundedRect(x + 46, y + 1, 88, 8, 3)
    g.fillStyle(color);    g.fillRoundedRect(x + 46, y + 1, val * 8.8, 8, 3)
  }

  update() {
    this.bgBirds.forEach(b => {
      b.x += b.speed
      if (b.x > 860) b.x = -50
      this.drawBgBird(b.gfx, b.x, b.y)
    })
    this.clouds.forEach(c => {
      c.x += c.speed
      if (c.x > 860) c.x = -80
      this.drawCloud(c.gfx, c.x, c.y)
    })
  }
}
