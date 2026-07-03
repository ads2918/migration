import BaseLevelScene from './BaseLevelScene.js'

export default class DesertLevel1Scene extends BaseLevelScene {
  constructor() { super('DesertLevel1Scene') }

  getLevelNum()  { return 1 }
  getWorldId()   { return 'w2' }
  getWorldNum()  { return 2 }
  getNextScene() { return 'DesertLevel2Scene' }

  // Hot midday sky → blazing orange sunset → deep red-black night
  getSkyColors() {
    return {
      zenith:  [ [100,155,210], [130,100,45],  [70,25,15],   [8,4,14]   ],
      mid:     [ [195,180,145], [210,125,40],  [145,38,12],  [12,5,18]  ],
      horizon: [ [230,210,170], [245,170,75],  [205,60,12],  [20,8,24]  ],
      haze:    [ 0xddcc88, 0xff9922, 0x551100 ]
    }
  }

  getOceanColors() {
    return [ [38,105,180], [42,115,165], [150,70,60], [12,10,22] ]
  }

  getTerrainConfig() {
    return {
      groundBase: 0xc8a050, groundTop: 0xd4b060, groundDark: 0x9a7428,
      flatBase:   0xb89040, flatDark:  0x8a6820, grassColor: 0xaa9030,
      treeStyle:  'cactus',
      hillColors: [ [185,145,65], [160,105,40], [90,55,20] ]
    }
  }

  getEnemyConfig() {
    return {
      sharkSlots: [
        {x:1600,r:240},{x:2200,r:280},{x:2900,r:260},{x:3600,r:300},
        {x:4300,r:280},{x:5000,r:300},{x:5700,r:260},{x:6300,r:240},{x:6800,r:220}
      ],
      sharkSpdMin: 50, sharkSpdMax: 95,
      hunterXs: [240, 420, 595],
      hunterIntMin: 75, hunterIntMax: 120,
      hawkInterval: 220,
      whaleXs: [1900, 3200, 4500, 5800, 6600]
    }
  }
}
