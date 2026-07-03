import BaseLevelScene from './BaseLevelScene.js'

export default class Level1Scene extends BaseLevelScene {
  constructor() { super('Level1Scene') }

  getLevelNum()  { return 1 }
  getWorldId()   { return 'w1' }
  getWorldNum()  { return 1 }
  getNextScene() { return 'Level2Scene' }

  // Blue-sky summer day → orange sunset → dark night
  getSkyColors() {
    return {
      zenith:  [ [12,45,110],   [10,35,95],   [22,10,45],  [3,3,18]   ],
      mid:     [ [25,95,195],   [20,85,180],  [130,35,65], [6,6,28]   ],
      horizon: [ [105,175,225], [90,160,215], [255,85,20], [10,10,35] ],
      haze:    [ 0xccddee, 0xffcc88, 0x334466 ]
    }
  }

  getOceanColors() {
    return [ [15,90,200], [18,100,185], [130,55,100], [8,8,22] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0x3a6120, groundTop: 0x4e8030, groundDark: 0x2d4e18,
      flatBase:   0x2d5a1b, flatDark:  0x224415, grassColor: 0x5a9038,
      treeStyle:  'pine',
      hillColors: [ [55,90,75], [80,60,55], [30,20,38] ]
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
}
