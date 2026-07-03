import Phaser from 'phaser'
import { getWorldProgress } from '../gameState.js'
import { playSelect } from '../sounds.js'

const WORLD_META = {
  w1: {
    num: 1, name: 'Arctic Journey',
    levels: [
      { key: 'Level1Scene',       label: 'Level 1', desc: 'Forest & Coast',    color: 0x2980b9 },
      { key: 'Level2Scene',       label: 'Level 2', desc: 'Open Ocean Wind',   color: 0x1abc9c },
      { key: 'Level3Scene',       label: 'Level 3', desc: 'Storm Front',       color: 0x8e44ad }
    ],
    bgTop: 0x050e1a, bgBot: 0x0d3060,
    titleColor: '#5dade2', accentColor: 0x2980b9
  },
  w2: {
    num: 2, name: 'Desert Crossing',
    levels: [
      { key: 'DesertLevel1Scene', label: 'Level 1', desc: 'Scorching Sands',   color: 0xd35400 },
      { key: 'DesertLevel2Scene', label: 'Level 2', desc: 'Sand Storm',        color: 0xe67e22 },
      { key: 'DesertLevel3Scene', label: 'Level 3', desc: 'Blinding Tempest',  color: 0xc0392b }
    ],
    bgTop: 0x200e02, bgBot: 0x4a1e05,
    titleColor: '#f39c12', accentColor: 0xd35400
  },
  w3: {
    num: 3, name: 'Burning Forest',
    levels: [
      { key: 'ForestLevel1Scene', label: 'Level 1', desc: 'Wildfire Breaks',   color: 0xe74c3c },
      { key: 'ForestLevel2Scene', label: 'Level 2', desc: 'Blazing Canopy',    color: 0xc0392b },
      { key: 'ForestLevel3Scene', label: 'Level 3', desc: 'Inferno',           color: 0x922b21 }
    ],
    bgTop: 0x1a0502, bgBot: 0x3d0c05,
    titleColor: '#e74c3c', accentColor: 0xc0392b
  }
}

export default class LevelSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'LevelSelectScene' }) }

  init(data) {
    this.birdData = data.bird
    this.worldId  = data.worldId
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height
    const meta = WORLD_META[this.worldId]
    const progress = getWorldProgress(this.worldId)

    this._drawBackground(W, H, meta)
    this._drawHeader(W, meta)
    this._drawPath(W, H)
    this._drawLevelNodes(W, H, meta, progress)
    this._drawBackButton(W, H)

    this.cameras.main.fadeIn(400)
  }

  _drawBackground(W, H, meta) {
    const sky = this.add.graphics()
    sky.fillGradientStyle(meta.bgTop, meta.bgTop, meta.bgBot, meta.bgBot, 1)
    sky.fillRect(0, 0, W, H)

    // Scattered stars/embers
    for (let i = 0; i < 40; i++) {
      const sx = Phaser.Math.Between(0, W)
      const sy = Phaser.Math.Between(0, H * 0.7)
      const sc = this.worldId === 'w3' ? 0xff6622 : 0xffffff
      const sa = Phaser.Math.FloatBetween(0.15, 0.7)
      this.add.circle(sx, sy, Phaser.Math.FloatBetween(0.5, 1.5), sc, sa)
    }

    // Ground strip
    const gColor = this.worldId === 'w2' ? 0x7a4a10 : this.worldId === 'w3' ? 0x2a1408 : 0x1a3a10
    const g = this.add.graphics()
    g.fillStyle(gColor, 0.9); g.fillRect(0, H - 40, W, 40)
    g.fillStyle(0x000000, 0.3); g.fillRect(0, H - 10, W, 10)
  }

  _drawHeader(W, meta) {
    this.add.text(W / 2, 28, `World ${meta.num}`, {
      fontSize: '14px', color: '#888899', stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5)
    this.add.text(W / 2, 52, meta.name, {
      fontSize: '32px', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      color: meta.titleColor, stroke: '#000000', strokeThickness: 5
    }).setOrigin(0.5)
    this.add.text(W / 2, 84, 'Select a level', {
      fontSize: '13px', color: '#778899', fontStyle: 'italic'
    }).setOrigin(0.5)

    if (this.birdData) {
      this.add.text(W - 14, 14, `Flying as: ${this.birdData.name}`, {
        fontSize: '11px', color: '#778899', stroke: '#000', strokeThickness: 2
      }).setOrigin(1, 0)
    }
  }

  _drawPath(W, H) {
    const nodeY = H / 2 + 20
    const nodeXs = [W * 0.2, W * 0.5, W * 0.8]
    const g = this.add.graphics()
    g.lineStyle(3, 0x334455, 0.6)
    // Dashed path between nodes
    for (let x = nodeXs[0] + 60; x < nodeXs[2] - 60; x += 18) {
      g.beginPath(); g.moveTo(x, nodeY); g.lineTo(x + 10, nodeY); g.strokePath()
    }
  }

  _drawLevelNodes(W, H, meta, progress) {
    const nodeY = H / 2 + 20
    const nodeXs = [W * 0.2, W * 0.5, W * 0.8]

    meta.levels.forEach((lvl, i) => {
      const nx = nodeXs[i]
      const completed  = progress >= i + 1
      const available  = progress >= i          // level i+1 unlocked if progress >= i
      const locked     = !available

      // Node shadow
      const ng = this.add.graphics()
      ng.fillStyle(0x000000, 0.3); ng.fillCircle(nx + 3, nodeY + 4, 44)

      // Node circle
      ng.fillStyle(locked ? 0x222233 : completed ? 0x1a5a2a : lvl.color, locked ? 0.6 : 0.95)
      ng.fillCircle(nx, nodeY, 44)
      ng.lineStyle(locked ? 1.5 : 3, locked ? 0x334455 : completed ? 0x2ecc71 : lvl.color, 1)
      ng.strokeCircle(nx, nodeY, 44)

      if (completed) {
        // Glow ring
        ng.lineStyle(8, 0x2ecc71, 0.2); ng.strokeCircle(nx, nodeY, 50)
        this.add.text(nx, nodeY, '✓', {
          fontSize: '32px', color: '#2ecc71', stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5, 0.5)
      } else if (locked) {
        this.add.text(nx, nodeY, '🔒', { fontSize: '26px' }).setOrigin(0.5, 0.5)
      } else {
        this.add.text(nx, nodeY, `${i + 1}`, {
          fontSize: '36px', fontStyle: 'bold', color: '#ffffff', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5, 0.5)
      }

      // Label
      this.add.text(nx, nodeY + 62, lvl.label, {
        fontSize: '16px', fontStyle: 'bold', color: locked ? '#445566' : '#ffffff',
        stroke: '#000', strokeThickness: 3
      }).setOrigin(0.5)
      this.add.text(nx, nodeY + 82, lvl.desc, {
        fontSize: '11px', color: locked ? '#334455' : '#99bbcc', fontStyle: 'italic'
      }).setOrigin(0.5)

      if (!locked) {
        const btn = this.add.text(nx, nodeY + 108, available ? '[ Play ]' : '[ Replay ]', {
          fontSize: '14px', color: completed ? '#2ecc71' : '#5dade2',
          stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setInteractive({ cursor: 'pointer' })
        const baseColor = completed ? '#2ecc71' : '#5dade2'
        btn.on('pointerover', () => btn.setColor('#ffffff'))
        btn.on('pointerout',  () => btn.setColor(baseColor))
        btn.on('pointerdown', () => {
          playSelect()
          this.cameras.main.fadeOut(350, 0, 0, 0)
          this.time.delayedCall(350, () => this.scene.start(lvl.key, { bird: this.birdData }))
        })

        // Also make the node itself clickable
        const hit = this.add.circle(nx, nodeY, 44, 0, 0).setInteractive({ cursor: 'pointer' })
        hit.on('pointerdown', () => {
          playSelect()
          this.cameras.main.fadeOut(350, 0, 0, 0)
          this.time.delayedCall(350, () => this.scene.start(lvl.key, { bird: this.birdData }))
        })
      }
    })
  }

  _drawBackButton(W, H) {
    const back = this.add.text(24, H - 20, '← World Map', {
      fontSize: '14px', color: '#6688aa', stroke: '#000', strokeThickness: 2
    }).setOrigin(0, 1).setInteractive({ cursor: 'pointer' })
    back.on('pointerover', () => back.setColor('#aaccee'))
    back.on('pointerout',  () => back.setColor('#6688aa'))
    back.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0)
      this.time.delayedCall(300, () => this.scene.start('WorldSelectScene', { bird: this.birdData }))
    })
  }
}
