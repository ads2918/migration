const KEY = 'migration_v1'
const defaults = () => ({
  coins: 0,
  unlocked: ['tern', 'goose', 'hummingbird'],
  worldProgress: { w1: 0, w2: 0, w3: 0 },
  unlockedWorlds: ['w1']
})

export function loadState() {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } }
  catch { return defaults() }
}

export function saveState(s) { localStorage.setItem(KEY, JSON.stringify(s)) }

export function addCoins(n) {
  const s = loadState(); s.coins += n; saveState(s); return s.coins
}

export function spendCoins(n) {
  const s = loadState()
  if (s.coins < n) return false
  s.coins -= n; saveState(s); return true
}

export function unlockBird(id) {
  const s = loadState()
  if (!s.unlocked.includes(id)) { s.unlocked.push(id); saveState(s) }
  return s
}

export function completeLevel(worldId, levelNum) {
  const s = loadState()
  if (!s.worldProgress) s.worldProgress = { w1: 0, w2: 0, w3: 0 }
  if (levelNum > (s.worldProgress[worldId] || 0)) {
    s.worldProgress[worldId] = levelNum
    saveState(s)
  }
}

export function unlockWorld(worldId) {
  const s = loadState()
  if (!s.unlockedWorlds) s.unlockedWorlds = ['w1']
  if (!s.unlockedWorlds.includes(worldId)) { s.unlockedWorlds.push(worldId); saveState(s) }
}

export function getWorldProgress(worldId) {
  const s = loadState()
  return ((s.worldProgress) || {})[worldId] || 0
}

export function isWorldUnlocked(worldId) {
  const s = loadState()
  return (s.unlockedWorlds || ['w1']).includes(worldId)
}
