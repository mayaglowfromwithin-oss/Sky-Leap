'use strict';

const rpgContent = document.getElementById('rpg-content');
const rpgHud = document.getElementById('rpg-hud');
const RPG_SAVE_KEY = 'sky-leap-rpg-save-v1';

const RPG_NPCS = [
  { id: 'bren', name: 'Bren', role: 'Forgeron', icon: '⚒', service: 'forge', region: 0, rescue: 'Bren rejoint Nexus. La forge est désormais ouverte !' },
  { id: 'tessa', name: 'Tessa', role: 'Maître d’armes', icon: '🗡', service: 'skills', region: 0, rescue: 'Tessa rejoint Nexus. L’arbre de compétences est débloqué !' },
  { id: 'sera', name: 'Sera', role: 'Enchanteresse', icon: '🔮', service: 'enchant', region: 1, rescue: 'Sera rejoint Nexus. Les enchantements sont débloqués !' },
  { id: 'orion', name: 'Orion', role: 'Mage', icon: '✨', service: 'magic', region: 1, rescue: 'Orion rejoint Nexus. La magie est débloquée !' },
  { id: 'milo', name: 'Milo', role: 'Artisan', icon: '🛠', service: 'metier', region: 2, rescue: 'Milo rejoint Nexus. Les métiers et sous-métiers sont débloqués !' },
  { id: 'nana', name: 'Nana', role: 'Cuisinière', icon: '🍲', service: 'cooking', region: 2, rescue: 'Nana rejoint Nexus. La cuisine est débloquée !' },
  { id: 'vex', name: 'Vex', role: 'Équipementier', icon: '🎒', service: 'equipment', region: 2, rescue: 'Vex rejoint Nexus. L’équipement est débloqué !' }
];

const RPG_ITEMS = {
  neon_sword: { name: 'Lame néon', type: 'weapon', atk: 5, description: 'L’arme de départ de Nyra.' },
  aether_vest: { name: 'Veste d’Aether', type: 'armor', def: 2, hp: 10, description: 'Une veste légère imprégnée d’énergie.' },
  iron_blade: { name: 'Lame de fer', type: 'weapon', atk: 12, description: 'Une lame forgée dans Nexus.' },
  shadow_charm: { name: 'Charme d’ombre', type: 'charm', crit: 0.1, description: 'Un charme qui augmente les critiques.' },
  potion: { name: 'Potion de vie', type: 'consumable', heal: 40, description: 'Restaure 40 PV.' },
  ether: { name: 'Élixir d’esprit', type: 'consumable', mp: 25, description: 'Restaure 25 PM.' },
  fire_rune: { name: 'Rune de feu', type: 'rune', element: 'fire', description: 'Enchante une arme : +5 attaque.' },
  ice_rune: { name: 'Rune de glace', type: 'rune', element: 'ice', description: 'Enchante une armure : +3 défense.' },
  lightning_rune: { name: 'Rune de foudre', type: 'rune', element: 'lightning', description: 'Enchante un charme : +10 % de critique.' },
  neon_stew: { name: 'Soupe néon', type: 'consumable', heal: 30, buff: 'attack', description: 'Soin et +5 attaque pendant 3 tours.' },
  aether_tea: { name: 'Thé d’Aether', type: 'consumable', mp: 25, buff: 'mp', description: 'Restaure 25 PM et 20 PM supplémentaires.' },
  festival_meal: { name: 'Festin d’Aether', type: 'consumable', heal: 999, buff: 'defense', description: 'Soin complet et +5 défense pendant 3 tours.' }
};

const RPG_SKILLS = [
  { id: 'power_strike', name: 'Frappe puissante', cost: 8, power: 1.8, description: 'Inflige 180 % des dégâts d’attaque.' },
  { id: 'dash', name: 'Dash néon', cost: 6, power: 0.8, effect: 'dodge', description: 'Attaque légère et évite la prochaine attaque.' },
  { id: 'whirlwind', name: 'Tourbillon', cost: 12, power: 1.4, effect: 'weaken', description: 'Attaque et réduit l’attaque de l’ennemi.' },
  { id: 'guard', name: 'Garde d’Aether', cost: 0, passive: true, description: 'Passif : +2 défense.' },
  { id: 'crit_master', name: 'Maîtrise critique', cost: 0, passive: true, description: 'Passif : +10 % de critique.' }
];

const RPG_SPELLS = [
  { id: 'fireball', name: 'Boule de feu', cost: 12, description: 'Dégâts d’esprit et brûlure pendant 3 tours.' },
  { id: 'heal', name: 'Soin d’Aether', cost: 10, heal: 35, description: 'Restaure 35 PV.' },
  { id: 'shield', name: 'Bouclier d’esprit', cost: 8, effect: 'shield', description: 'Réduit les deux prochaines attaques.' }
];

const RPG_COOKING = [
  { id: 'neon_stew', name: 'Soupe néon', gold: 10, herbes: 1 },
  { id: 'aether_tea', name: 'Thé d’Aether', gold: 12, herbes: 1 },
  { id: 'festival_meal', name: 'Festin d’Aether', gold: 25, herbes: 2, composants: 1 }
];

const RPG_METIERS = {
  forgeron: {
    name: 'Forge',
    subs: ['Lames', 'Armures'],
    recipes: [{ id: 'iron_blade', gold: 30, minerai: 2, composants: 1 }]
  },
  alchimiste: {
    name: 'Alchimie',
    subs: ['Potions', 'Runes'],
    recipes: [
      { id: 'ether', gold: 15, herbes: 1 },
      { id: 'fire_rune', gold: 20, composants: 1 }
    ]
  },
  artisan: {
    name: 'Artisanat',
    subs: ['Accessoires', 'Charmes'],
    recipes: [{ id: 'shadow_charm', gold: 40, composants: 2 }]
  }
};

const RPG_REGIONS = [
  {
    id: 'neon',
    name: 'Néon bleu',
    description: 'Les premiers îlots illuminés d’Aetheria.',
    encounters: [
      { id: 'slime', name: 'Slime néon', icon: '🟢', hp: 40, attack: 6, defense: 1, xp: 20, gold: 15, resources: { minerai: 1 }, rescue: ['bren'], before: 'Un slime néon bloque le chemin.', after: 'Le slime se dissout. Bren est prisonnier !' },
      { id: 'drone', name: 'Drone d’attaque', icon: '🤖', hp: 55, attack: 8, defense: 2, xp: 25, gold: 20, resources: { composants: 1 }, rescue: ['tessa'], before: 'Un drone vole au-dessus du pont.', after: 'Le drone tombe. Tessa est libérée !' },
      { id: 'gardien', name: 'Gardien de Fer', icon: '🛡', hp: 140, attack: 12, defense: 5, xp: 80, gold: 80, resources: { minerai: 3 }, boss: true, before: 'Le Gardien de Fer garde l’entrée de l’îlot.', after: 'Le Gardien de Fer tombe. La route vers Violet s’ouvre.' }
    ]
  },
  {
    id: 'violet',
    name: 'Violet',
    description: 'Des îlots instables baignés d’énergie magique.',
    encounters: [
      { id: 'golem', name: 'Golem violet', icon: '🗿', hp: 90, attack: 12, defense: 4, xp: 40, gold: 30, resources: { composants: 2 }, rescue: ['sera'], before: 'Un golem garde une rune ancienne.', after: 'Le golem se brise. Sera est sauvée !' },
      { id: 'drone_volt', name: 'Drone voltaïque', icon: '⚡', hp: 100, attack: 14, defense: 3, xp: 45, gold: 35, resources: { composants: 2 }, rescue: ['orion'], before: 'Un drone voltaïque surcharge la zone.', after: 'Le drone s’éteint. Orion est libéré !' },
      { id: 'serpent', name: 'Serpent Voltaïque', icon: '🐍', hp: 220, attack: 18, defense: 6, xp: 120, gold: 120, resources: { composants: 3 }, boss: true, before: 'Le Serpent Voltaïque s’enroule autour de l’îlot.', after: 'Le Serpent est vaincu. La magie d’Aetheria respire à nouveau.' }
    ]
  },
  {
    id: 'braise',
    name: 'Braise',
    description: 'Le territoire de VOrth, le Roi des Cendres.',
    encounters: [
      { id: 'golem_cendre', name: 'Golem de Cendre', icon: '🗿', hp: 140, attack: 18, defense: 7, xp: 60, gold: 45, resources: { minerai: 2 }, rescue: ['milo'], before: 'Un golem de cendre bloque l’atelier.', after: 'Le golem s’effondre. Milo est sauvé !' },
      { id: 'drone_ombre', name: 'Drone ombre', icon: '🌑', hp: 150, attack: 20, defense: 5, xp: 65, gold: 50, resources: { herbes: 2 }, rescue: ['nana'], before: 'Un drone ombre surveille la cuisine flottante.', after: 'Le drone disparaît. Nana est libérée !' },
      { id: 'gardien_vex', name: 'Gardien d’Équipement', icon: '🎒', hp: 170, attack: 22, defense: 8, xp: 70, gold: 55, resources: { composants: 2 }, rescue: ['vex'], before: 'Un gardien protège les coffres de Vex.', after: 'Le gardien est vaincu. Vex est libéré !' },
      { id: 'vorth', name: 'VOrth, Roi des Cendres', icon: '👑', hp: 350, attack: 28, defense: 10, xp: 250, gold: 300, resources: { minerai: 5, composants: 5 }, boss: true, final: true, before: 'VOrth brandit le Cœur d’Aether volé.', after: 'VOrth s’effondre. Le Cœur d’Aether est libre !' }
    ]
  }
];

const RPG_INTRO = [
  'Nexus est attaqué par les drones de VOrth, le Roi des Cendres.',
  'Nyra, coureuse des îlots flottants, prend la Lame néon et protège le village.',
  'L’archiviste Elar lui confie une mission : retrouver les artisans prisonniers et restaurer le Cœur d’Aether.'
];

const RPG_ENDING = [
  'VOrth est vaincu. Nyra restaure le Cœur d’Aether.',
  'Les îlots reprennent leur vol et Nexus renaît autour de ses sept artisans.',
  'Nyra devient la gardienne d’Aetheria. L’aventure peut continuer.'
];

function createRPGPlayer() {
  return {
    name: 'Nyra',
    level: 1,
    xp: 0,
    attributePoints: 0,
    skillPoints: 1,
    hp: 170,
    mp: 70,
    attributes: { force: 10, agility: 10, spirit: 10, vitality: 10 },
    gold: 50,
    resources: { minerai: 2, herbes: 2, composants: 1, runes: 0 },
    inventory: { neon_sword: 1, aether_vest: 1, potion: 3 },
    equipment: { weapon: 'neon_sword', armor: 'aether_vest', charm: null },
    upgrades: { weapon: 0, armor: 0, charm: 0 },
    enchantments: { weapon: null, armor: null, charm: null },
    unlockedSkills: ['power_strike'],
    knownSpells: [],
    metier: null,
    sousMetier: null
  };
}

function createRPGState() {
  return {
    screen: 'menu',
    player: createRPGPlayer(),
    rescued: [],
    progress: { region: 0, encounter: 0, completed: false },
    service: null,
    combat: null,
    dialogue: null
  };
}

let game = createRPGState();

function hasRPGSave() {
  if (typeof localStorage === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(RPG_SAVE_KEY));
  } catch {
    return false;
  }
}

function saveRPG() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(RPG_SAVE_KEY, JSON.stringify({
      player: game.player,
      rescued: game.rescued,
      progress: game.progress
    }));
  } catch {}
}

function normalizeRPGPlayer(saved) {
  const base = createRPGPlayer();
  if (!saved) return base;
  return {
    ...base,
    ...saved,
    attributes: { ...base.attributes, ...(saved.attributes || {}) },
    resources: { ...base.resources, ...(saved.resources || {}) },
    inventory: { ...base.inventory, ...(saved.inventory || {}) },
    equipment: { ...base.equipment, ...(saved.equipment || {}) },
    upgrades: { ...base.upgrades, ...(saved.upgrades || {}) },
    enchantments: { ...base.enchantments, ...(saved.enchantments || {}) },
    unlockedSkills: Array.isArray(saved.unlockedSkills) ? saved.unlockedSkills : base.unlockedSkills,
    knownSpells: Array.isArray(saved.knownSpells) ? saved.knownSpells : []
  };
}

function loadRPG() {
  if (!hasRPGSave()) {
    startNewRPG();
    return;
  }
  try {
    const data = JSON.parse(localStorage.getItem(RPG_SAVE_KEY));
    game.player = normalizeRPGPlayer(data.player);
    game.rescued = Array.isArray(data.rescued) ? data.rescued : [];
    game.progress = { region: 0, encounter: 0, completed: false, ...(data.progress || {}) };
    game.screen = 'village';
    game.combat = null;
    game.dialogue = null;
    renderRPG();
  } catch {
    startNewRPG();
  }
}

function startNewRPG() {
  game = createRPGState();
  game.screen = 'dialogue';
  game.dialogue = {
    lines: RPG_INTRO,
    index: 0,
    callback: () => {
      game.screen = 'village';
    }
  };
  saveRPG();
  renderRPG();
}

function getRPGPlayerStats() {
  const player = game.player;
  const weapon = RPG_ITEMS[player.equipment.weapon];
  const armor = RPG_ITEMS[player.equipment.armor];
  const charm = RPG_ITEMS[player.equipment.charm];
  const upgrades = player.upgrades;
  const enchantments = player.enchantments;
  let metierBonus = {};
  if (player.metier === 'forgeron') metierBonus = { attack: 3 };
  if (player.metier === 'alchimiste') metierBonus = { mp: 10 };
  if (player.metier === 'artisan') metierBonus = { crit: 0.05 };
  const maxHp = 80 + player.attributes.vitality * 8 + (armor ? armor.hp || 0 : 0) + upgrades.armor * 5;
  const maxMp = 30 + player.attributes.spirit * 4 + (metierBonus.mp || 0);
  const attack = 8 + player.level * 2 + player.attributes.force * 1.5
    + (weapon ? weapon.atk || 0 : 0) + upgrades.weapon * 2
    + (metierBonus.attack || 0) + (enchantments.weapon === 'fire' ? 5 : 0);
  const defense = 2 + player.attributes.vitality * 0.8 + (armor ? armor.def || 0 : 0)
    + upgrades.armor * 2 + (enchantments.armor === 'ice' ? 3 : 0)
    + (player.unlockedSkills.includes('guard') ? 2 : 0);
  const crit = 0.05 + player.attributes.agility * 0.01 + (charm ? charm.crit || 0 : 0)
    + (metierBonus.crit || 0) + (enchantments.charm === 'lightning' ? 0.1 : 0)
    + (player.unlockedSkills.includes('crit_master') ? 0.1 : 0);
  return { maxHp, maxMp, attack, defense, crit };
}

function clampRPGVitals() {
  const stats = getRPGPlayerStats();
  game.player.hp = Math.max(0, Math.min(game.player.hp, stats.maxHp));
  game.player.mp = Math.max(0, Math.min(game.player.mp, stats.maxMp));
}

function getRPGXpNeeded() {
  return 100 * game.player.level;
}

function gainRPGXP(amount) {
  const player = game.player;
  player.xp += amount;
  while (player.xp >= getRPGXpNeeded()) {
    player.xp -= getRPGXpNeeded();
    player.level += 1;
    player.attributePoints += 2;
    player.skillPoints += 1;
    const stats = getRPGPlayerStats();
    player.hp = stats.maxHp;
    player.mp = stats.maxMp;
  }
}

function addRPGItem(id, quantity = 1) {
  game.player.inventory[id] = (game.player.inventory[id] || 0) + quantity;
}

function removeRPGItem(id, quantity = 1) {
  const remaining = (game.player.inventory[id] || 0) - quantity;
  if (remaining <= 0) delete game.player.inventory[id];
  else game.player.inventory[id] = remaining;
}

function getRPGItemCount(id) {
  return game.player.inventory[id] || 0;
}

function canAffordRPG(cost) {
  if (game.player.gold < (cost.gold || 0)) return false;
  return ['minerai', 'herbes', 'composants', 'runes'].every(key => {
    return (game.player.resources[key] || 0) >= (cost[key] || 0);
  });
}

function spendRPG(cost) {
  game.player.gold -= cost.gold || 0;
  for (const key of ['minerai', 'herbes', 'composants', 'runes']) {
    game.player.resources[key] = (game.player.resources[key] || 0) - (cost[key] || 0);
  }
}

function getCurrentRPGEncounter() {
  const region = RPG_REGIONS[game.progress.region];
  if (!region) return null;
  return region.encounters[game.progress.encounter] || null;
}

function rpgButton(label, action, data = {}, disabled = false) {
  const attributes = Object.entries(data)
    .map(([key, value]) => `data-${key}="${value}"`)
    .join(' ');
  return `<button data-action="${action}" ${attributes} ${disabled ? 'disabled' : ''}>${label}</button>`;
}

function rpgBar(value, max, className) {
  const percent = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0;
  return `<div class="bar ${className}"><span style="width:${percent}%"></span></div>`;
}

function renderRPGMenu() {
  return `
    <section class="hero-banner">
      <h2>L’Héritage d’Aetheria</h2>
      <p>Nyra doit sauver les artisans de Nexus, débloquer leurs mécaniques et affronter VOrth, le Roi des Cendres.</p>
      <div class="button-row">
        ${rpgButton('Nouvelle aventure', 'new-game')}
        ${rpgButton('Continuer', 'continue', {}, !hasRPGSave())}
      </div>
    </section>
  `;
}

function renderRPGNavigation() {
  return `
    <div class="button-row">
      ${rpgButton('Village', 'screen', { id: 'village' })}
      ${rpgButton('Aventure', 'screen', { id: 'adventure' })}
      ${rpgButton('Personnage', 'screen', { id: 'character' })}
      ${rpgButton('Inventaire', 'screen', { id: 'inventory' })}
    </div>
  `;
}

function renderRPGVillage() {
  const current = game.progress.completed ? null : getCurrentRPGEncounter();
  const npcs = RPG_NPCS.map(npc => {
    const rescued = game.rescued.includes(npc.id);
    return `
      <article class="npc-card ${rescued ? '' : 'locked'}">
        <div class="npc-icon">${npc.icon}</div>
        <h3>${npc.name}</h3>
        <p>${npc.role}</p>
        ${rescued
          ? rpgButton(`Ouvrir : ${npc.service}`, 'npc', { id: npc.id })
          : `<span class="tag">À retrouver : ${RPG_REGIONS[npc.region].name}</span>`}
      </article>
    `;
  }).join('');
  return `
    ${renderRPGNavigation()}
    <section class="hero-banner">
      <h2>Nexus</h2>
      <p>Le village des artisans sauvés. Chaque PNJ débloque une mécanique essentielle pour affronter VOrth.</p>
      <p><strong>Objectif :</strong> ${current ? `${current.name} — ${RPG_REGIONS[game.progress.region].name}` : 'Aetheria est libre.'}</p>
      ${rpgButton('Aller en aventure', 'screen', { id: 'adventure' })}
    </section>
    <div class="npc-grid">${npcs}</div>
  `;
}

function renderRPGAdventure() {
  const region = RPG_REGIONS[game.progress.region];
  const encounter = getCurrentRPGEncounter();
  const regions = RPG_REGIONS.map((item, index) => {
    const status = game.progress.completed || index < game.progress.region
      ? '<span class="success">Libérée</span>'
      : index === game.progress.region ? '<span class="tag">En cours</span>' : '<span class="muted">Verrouillée</span>';
    return `<li><span>${item.name}</span>${status}</li>`;
  }).join('');
  return `
    ${renderRPGNavigation()}
    <section class="panel">
      <h2>Aventure</h2>
      ${game.progress.completed
        ? '<p>Aetheria est sauvée. Vous pouvez rejouer les combats depuis le village.</p>'
        : `<h3>${region.name}</h3><p>${region.description}</p>
           <div class="card">
             <div class="enemy-icon">${encounter.icon}</div>
             <h3>${encounter.name}</h3>
             <p>PV ${encounter.hp} · Attaque ${encounter.attack} · Défense ${encounter.defense}</p>
             ${encounter.boss ? '<span class="tag danger">Boss</span>' : ''}
             ${rpgButton('Commencer le combat', 'start-encounter')}
           </div>`}
      <h3>Progression</h3>
      <ul class="quest-list">${regions}</ul>
    </section>
  `;
}

function renderRPGCharacter() {
  const player = game.player;
  const stats = getRPGPlayerStats();
  const attributes = Object.entries(player.attributes).map(([key, value]) => `
    <li>
      <span>${key} : <strong>${value}</strong></span>
      ${rpgButton('+', 'attribute', { id: key }, player.attributePoints <= 0)}
    </li>
  `).join('');
  const skills = RPG_SKILLS.filter(skill => player.unlockedSkills.includes(skill.id))
    .map(skill => `<li><span>${skill.name}</span><span class="tag">${skill.passive ? 'Passif' : `${skill.cost} PM`}</span></li>`)
    .join('');
  const equipment = ['weapon', 'armor', 'charm'].map(slot => {
    const item = RPG_ITEMS[player.equipment[slot]];
    return `<li><span>${slot}</span><span>${item ? item.name : 'Vide'}</span></li>`;
  }).join('');
  return `
    ${renderRPGNavigation()}
    <section class="panel">
      <h2>Nyra — Niveau ${player.level}</h2>
      <p>Points d’attributs : <strong>${player.attributePoints}</strong> · Points de compétence : <strong>${player.skillPoints}</strong></p>
      <ul class="stat-list">${attributes}</ul>
      <p>Attaque ${Math.round(stats.attack)} · Défense ${Math.round(stats.defense)} · Critique ${Math.round(stats.crit * 100)} %</p>
      <h3>Compétences</h3>
      <ul class="stat-list">${skills || '<li>Aucune compétence apprise.</li>'}</ul>
      <h3>Équipement</h3>
      <ul class="stat-list">${equipment}</ul>
      <p>Métier : ${player.metier || 'Non choisi'} ${player.sousMetier ? `— ${player.sousMetier}` : ''}</p>
    </section>
  `;
}

function renderRPGInventory() {
  const entries = Object.entries(game.player.inventory).filter(([, quantity]) => quantity > 0);
  const items = entries.map(([id, quantity]) => {
    const item = RPG_ITEMS[id];
    if (!item) return '';
    const action = item.type === 'consumable'
      ? rpgButton('Utiliser', 'use-item', { id })
      : item.type === 'rune' ? '<span class="tag">Enchantement</span>'
        : game.rescued.includes('vex') ? rpgButton('Équiper', 'equip', { id }) : '<span class="tag">Via Vex</span>';
    return `<li><span><strong>${item.name}</strong> ×${quantity}<br><span class="muted">${item.description}</span></span>${action}</li>`;
  }).join('');
  return `
    ${renderRPGNavigation()}
    <section class="panel">
      <h2>Inventaire</h2>
      <p>Éclats : ${game.player.gold} · Minerai : ${game.player.resources.minerai} · Herbes : ${game.player.resources.herbes} · Composants : ${game.player.resources.composants}</p>
      <ul class="item-list">${items || '<li>Aucun objet.</li>'}</ul>
    </section>
  `;
}

function renderRPGForge() {
  const slots = ['weapon', 'armor'];
  const rows = slots.map(slot => {
    const item = RPG_ITEMS[game.player.equipment[slot]];
    const level = game.player.upgrades[slot];
    const cost = { gold: 20 * (level + 1), minerai: level + 1 };
    return `
      <li>
        <span>${item ? item.name : slot} — niveau ${level}/5</span>
        ${rpgButton(`Améliorer (${cost.gold} éclats, ${cost.minerai} minerai)`, 'forge-upgrade', { slot }, level >= 5 || !canAffordRPG(cost))}
      </li>
    `;
  }).join('');
  return `<section class="panel"><h2>Forge de Bren</h2><ul class="item-list">${rows}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGSkills() {
  const rows = RPG_SKILLS.map(skill => {
    const unlocked = game.player.unlockedSkills.includes(skill.id);
    return `
      <li>
        <span><strong>${skill.name}</strong><br><span class="muted">${skill.description}</span></span>
        ${unlocked ? '<span class="success">Apprise</span>' : rpgButton('Apprendre (1 point)', 'learn-skill', { id: skill.id }, game.player.skillPoints <= 0)}
      </li>
    `;
  }).join('');
  return `<section class="panel"><h2>Arbre de compétences de Tessa</h2><p>Points restants : ${game.player.skillPoints}</p><ul class="item-list">${rows}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGEnchant() {
  const slots = ['weapon', 'armor', 'charm'];
  const slotRows = slots.map(slot => {
    const current = game.player.enchantments[slot];
    const runes = Object.entries(RPG_ITEMS).filter(([, item]) => item.type === 'rune').map(([id, rune]) => `
      ${rpgButton(`${rune.name} (${getRPGItemCount(id)})`, 'enchant', { slot, rune: id }, getRPGItemCount(id) <= 0 || game.player.gold < 15)}
    `).join(' ');
    return `<li><span>${slot} — ${current || 'aucun enchantement'}</span><div class="button-row">${runes}</div></li>`;
  }).join('');
  return `<section class="panel"><h2>Enchantement de Sera</h2><p>Chaque rune coûte 15 éclats.</p><ul class="item-list">${slotRows}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGMagic() {
  const rows = RPG_SPELLS.map(spell => {
    const known = game.player.knownSpells.includes(spell.id);
    return `
      <li>
        <span><strong>${spell.name}</strong> — ${spell.cost} PM<br><span class="muted">${spell.description}</span></span>
        ${known ? '<span class="success">Appris</span>' : rpgButton('Apprendre (30 éclats, 1 composant)', 'learn-spell', { id: spell.id }, !canAffordRPG({ gold: 30, composants: 1 }))}
      </li>
    `;
  }).join('');
  return `<section class="panel"><h2>Magie d’Orion</h2><ul class="item-list">${rows}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGMetier() {
  if (!game.player.metier) {
    const choices = Object.entries(RPG_METIERS).map(([id, metier]) => `
      <article class="card">
        <h3>${metier.name}</h3>
        <p>Sous-métiers : ${metier.subs.join(', ')}</p>
        ${rpgButton('Choisir', 'choose-metier', { id })}
      </article>
    `).join('');
    return `<section class="panel"><h2>Métiers de Milo</h2><div class="card-grid">${choices}</div>${rpgButton('Retour', 'service-back')}</section>`;
  }
  const metier = RPG_METIERS[game.player.metier];
  const subs = metier.subs.map(sub => game.player.sousMetier === sub
    ? `<span class="tag">${sub}</span>`
    : rpgButton(sub, 'choose-submetier', { id: sub })).join(' ');
  const recipes = metier.recipes.map(recipe => {
    const item = RPG_ITEMS[recipe.id];
    const cost = { gold: recipe.gold, minerai: recipe.minerai || 0, herbes: recipe.herbes || 0, composants: recipe.composants || 0, runes: recipe.runes || 0 };
    return `<li><span>${item.name}<br><span class="muted">${item.description}</span></span>${rpgButton('Fabriquer', 'craft', { id: recipe.id }, !canAffordRPG(cost))}</li>`;
  }).join('');
  return `<section class="panel"><h2>${metier.name}</h2><p>Sous-métier : ${game.player.sousMetier || 'à choisir'} ${subs}</p><ul class="item-list">${recipes}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGCooking() {
  const rows = RPG_COOKING.map(recipe => {
    const item = RPG_ITEMS[recipe.id];
    const cost = { gold: recipe.gold, herbes: recipe.herbes, composants: recipe.composants || 0 };
    return `<li><span>${item.name}<br><span class="muted">${item.description}</span></span>${rpgButton('Cuisiner', 'cook', { id: recipe.id }, !canAffordRPG(cost))}</li>`;
  }).join('');
  return `<section class="panel"><h2>Cuisine de Nana</h2><ul class="item-list">${rows}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGEquipment() {
  const gear = Object.entries(game.player.inventory)
    .filter(([id, quantity]) => quantity > 0 && RPG_ITEMS[id] && ['weapon', 'armor', 'charm'].includes(RPG_ITEMS[id].type))
    .map(([id]) => {
      const item = RPG_ITEMS[id];
      return `<li><span>${item.name} — ${item.type}</span>${rpgButton('Équiper', 'equip', { id })}</li>`;
    }).join('');
  const slots = ['weapon', 'armor', 'charm'].map(slot => {
    const item = RPG_ITEMS[game.player.equipment[slot]];
    return `<li><span>${slot} : ${item ? item.name : 'Vide'}</span>${slot !== 'weapon' ? rpgButton('Retirer', 'unequip', { slot }) : ''}</li>`;
  }).join('');
  return `<section class="panel"><h2>Équipement de Vex</h2><h3>Équipé</h3><ul class="item-list">${slots}</ul><h3>Objets possédés</h3><ul class="item-list">${gear || '<li>Aucun équipement.</li>'}</ul>${rpgButton('Retour', 'service-back')}</section>`;
}

function renderRPGService() {
  const npc = RPG_NPCS.find(item => item.id === game.service);
  if (!npc) return renderRPGVillage();
  const panels = {
    forge: renderRPGForge,
    skills: renderRPGSkills,
    enchant: renderRPGEnchant,
    magic: renderRPGMagic,
    metier: renderRPGMetier,
    cooking: renderRPGCooking,
    equipment: renderRPGEquipment
  };
  return panels[npc.service]();
}

function renderRPGCombat() {
  const combat = game.combat;
  const enemy = combat.enemy;
  const stats = getRPGPlayerStats();
  const log = combat.log.slice(-6).map(line => `<p>${line}</p>`).join('');
  let actions = '';
  if (combat.submenu === 'skills') {
    const skills = RPG_SKILLS.filter(skill => !skill.passive && game.player.unlockedSkills.includes(skill.id));
    actions = `<div class="button-row">${skills.map(skill => rpgButton(`${skill.name} (${skill.cost} PM)`, 'skill', { id: skill.id }, game.player.mp < skill.cost)).join('')}</div>${rpgButton('Retour', 'submenu-back')}`;
  } else if (combat.submenu === 'magic') {
    const spells = RPG_SPELLS.filter(spell => game.player.knownSpells.includes(spell.id));
    actions = spells.length
      ? `<div class="button-row">${spells.map(spell => rpgButton(`${spell.name} (${spell.cost} PM)`, 'magic', { id: spell.id }, game.player.mp < spell.cost)).join('')}</div>`
      : '<p>Aucun sortilège appris. Visitez Orion à Nexus.</p>';
    actions += rpgButton('Retour', 'submenu-back');
  } else if (combat.submenu === 'items') {
    const items = Object.entries(game.player.inventory).filter(([id, quantity]) => quantity > 0 && RPG_ITEMS[id] && RPG_ITEMS[id].type === 'consumable');
    actions = items.length
      ? `<div class="button-row">${items.map(([id]) => rpgButton(RPG_ITEMS[id].name, 'item', { id })).join('')}</div>`
      : '<p>Aucun objet consommable.</p>';
    actions += rpgButton('Retour', 'submenu-back');
  } else {
    actions = `
      <div class="combat-actions">
        ${rpgButton('Attaquer', 'attack')}
        ${rpgButton('Compétences', 'skill-menu')}
        ${rpgButton('Magie', 'magic-menu')}
        ${rpgButton('Objets', 'item-menu')}
        ${rpgButton('Fuir', 'flee')}
      </div>
    `;
  }
  return `
    <div class="combat-layout">
      <section class="combat-card">
        <div class="enemy-icon">${enemy.icon}</div>
        <h2>${enemy.name}</h2>
        <p>PV ${enemy.hp} / ${enemy.maxHp}</p>
        ${rpgBar(enemy.hp, enemy.maxHp, 'hp')}
        ${enemy.boss ? '<span class="tag danger">Boss — phase ${enemy.phase}</span>' : ''}
      </section>
      <section class="combat-card">
        <h2>Nyra</h2>
        <p>PV ${game.player.hp} / ${stats.maxHp} · PM ${game.player.mp} / ${stats.maxMp}</p>
        ${rpgBar(game.player.hp, stats.maxHp, 'hp')}
        ${rpgBar(game.player.mp, stats.maxMp, 'mp')}
      </section>
    </div>
    <section class="panel">
      <div class="combat-log">${log}</div>
      ${actions}
    </section>
  `;
}

function renderRPGDialogue() {
  const dialogue = game.dialogue;
  const line = dialogue.lines[dialogue.index];
  return `
    <section class="panel dialogue-box">
      <h2>Dialogue</h2>
      <p>${line}</p>
      ${rpgButton(dialogue.index >= dialogue.lines.length - 1 ? 'Continuer' : 'Suivant', 'dialogue-next')}
    </section>
  `;
}

function renderRPG() {
  rpgHud.hidden = game.screen === 'menu';
  if (!rpgHud.hidden) {
    const stats = getRPGPlayerStats();
    document.getElementById('rpg-level').textContent = String(game.player.level);
    document.getElementById('rpg-hp').textContent = `${game.player.hp} / ${stats.maxHp}`;
    document.getElementById('rpg-mp').textContent = `${game.player.mp} / ${stats.maxMp}`;
    document.getElementById('rpg-xp').textContent = `${game.player.xp} / ${getRPGXpNeeded()}`;
    document.getElementById('rpg-gold').textContent = String(game.player.gold);
  }
  const screens = {
    menu: renderRPGMenu,
    village: renderRPGVillage,
    adventure: renderRPGAdventure,
    character: renderRPGCharacter,
    inventory: renderRPGInventory,
    service: renderRPGService,
    combat: renderRPGCombat,
    dialogue: renderRPGDialogue
  };
  if (game.screen === 'gameOver') {
    rpgContent.innerHTML = `<section class="panel"><h2 class="danger">Défaite</h2><p>Nyra a été vaincue. Retournez à Nexus pour vous soigner et réessayer.</p>${rpgButton('Réessayer', 'retry')} ${rpgButton('Menu', 'menu')}</section>`;
    return;
  }
  if (game.screen === 'victory') {
    rpgContent.innerHTML = `<section class="hero-banner"><h2>Aetheria est sauvée !</h2><p>${RPG_ENDING.join(' ')}</p>${rpgButton('Retour au menu', 'menu')}</section>`;
    return;
  }
  rpgContent.innerHTML = (screens[game.screen] || renderRPGMenu)();
}

function showRPGDialogue(lines, callback) {
  game.dialogue = { lines, index: 0, callback };
  game.screen = 'dialogue';
  renderRPG();
}

function advanceRPGDialogue() {
  const dialogue = game.dialogue;
  if (!dialogue) return;
  if (dialogue.index < dialogue.lines.length - 1) {
    dialogue.index += 1;
    renderRPG();
    return;
  }
  const callback = dialogue.callback;
  game.dialogue = null;
  if (callback) callback();
  renderRPG();
}

function startRPGEncounter() {
  const encounter = getCurrentRPGEncounter();
  if (!encounter || game.progress.completed) return;
  game.combat = {
    enemy: {
      ...encounter,
      maxHp: encounter.hp,
      phase: 1,
      burn: 0
    },
    log: [`${encounter.name} apparaît !`],
    submenu: null,
    turn: 1,
    playerShield: 0,
    attackBuff: 0,
    defenseBuff: 0,
    dodge: false
  };
  game.screen = 'combat';
  if (encounter.before) showRPGDialogue([encounter.before], () => {
    game.screen = 'combat';
  });
  else renderRPG();
}

function rpgPlayerDamage(multiplier = 1) {
  const combat = game.combat;
  const stats = getRPGPlayerStats();
  const attack = stats.attack + (combat.attackBuff > 0 ? 5 : 0);
  const critical = Math.random() < stats.crit;
  const damage = Math.max(1, Math.round((attack * multiplier - combat.enemy.defense) * (critical ? 1.8 : 1)));
  combat.enemy.hp = Math.max(0, combat.enemy.hp - damage);
  combat.log.push(`Nyra inflige ${damage} dégâts${critical ? ' (critique)' : ''}.`);
}

function rpgEnemyTurn() {
  const combat = game.combat;
  const enemy = combat.enemy;
  if (enemy.burn > 0) {
    enemy.hp = Math.max(0, enemy.hp - 5);
    enemy.burn -= 1;
    combat.log.push('La brûlure inflige 5 dégâts à l’ennemi.');
    if (enemy.hp <= 0) {
      winRPGCombat();
      return;
    }
  }
  if (enemy.boss && enemy.phase === 1 && enemy.hp < enemy.maxHp * 0.5) {
    enemy.phase = 2;
    enemy.attack += 5;
    combat.log.push(`${enemy.name} entre dans sa phase finale !`);
  }
  if (combat.dodge) {
    combat.dodge = false;
    combat.log.push('Nyra évite l’attaque.');
  } else {
    const stats = getRPGPlayerStats();
    let damage = Math.max(1, Math.round(enemy.attack - stats.defense + (Math.random() * 4 - 2)));
    if (combat.playerShield > 0) {
      damage = Math.max(0, damage - 8);
      combat.playerShield -= 1;
    }
    if (combat.defenseBuff > 0) {
      damage = Math.max(0, damage - 5);
      combat.defenseBuff -= 1;
    }
    game.player.hp = Math.max(0, game.player.hp - damage);
    combat.log.push(`${enemy.name} inflige ${damage} dégâts.`);
  }
  if (game.player.hp <= 0) {
    loseRPGCombat();
    return;
  }
  combat.turn += 1;
  if (combat.attackBuff > 0) combat.attackBuff -= 1;
  renderRPG();
}

function winRPGCombat() {
  const encounter = getCurrentRPGEncounter();
  const player = game.player;
  gainRPGXP(encounter.xp);
  player.gold += encounter.gold;
  for (const [key, value] of Object.entries(encounter.resources || {})) {
    player.resources[key] = (player.resources[key] || 0) + value;
  }
  const lines = [];
  if (encounter.after) lines.push(encounter.after);
  for (const id of encounter.rescue || []) {
    if (!game.rescued.includes(id)) {
      game.rescued.push(id);
      const npc = RPG_NPCS.find(item => item.id === id);
      lines.push(`${npc.name} : ${npc.rescue}`);
    }
  }
  if (encounter.boss) {
    if (encounter.final) {
      game.progress.completed = true;
      lines.push(...RPG_ENDING);
    } else {
      lines.push(`${RPG_REGIONS[game.progress.region].name} est libérée.`);
      game.progress.region += 1;
      game.progress.encounter = 0;
    }
  } else {
    game.progress.encounter += 1;
  }
  game.combat = null;
  saveRPG();
  showRPGDialogue(lines.length ? lines : ['Victoire !'], () => {
    game.screen = game.progress.completed ? 'victory' : 'village';
  });
}

function loseRPGCombat() {
  game.combat = null;
  game.screen = 'gameOver';
  saveRPG();
  renderRPG();
}

function rpgCombatAction(type, id) {
  if (game.screen !== 'combat' || !game.combat) return;
  const combat = game.combat;
  if (type === 'attack') {
    rpgPlayerDamage(1);
    combat.submenu = null;
  } else if (type === 'skill') {
    const skill = RPG_SKILLS.find(item => item.id === id);
    if (!skill || skill.passive || !game.player.unlockedSkills.includes(id) || game.player.mp < skill.cost) return;
    game.player.mp -= skill.cost;
    rpgPlayerDamage(skill.power || 1);
    if (skill.effect === 'dodge') combat.dodge = true;
    if (skill.effect === 'weaken') combat.enemy.attack = Math.max(1, combat.enemy.attack - 2);
    combat.log.push(`Nyra utilise ${skill.name}.`);
    combat.submenu = null;
  } else if (type === 'magic') {
    const spell = RPG_SPELLS.find(item => item.id === id);
    if (!spell || !game.player.knownSpells.includes(id) || game.player.mp < spell.cost) return;
    game.player.mp -= spell.cost;
    const stats = getRPGPlayerStats();
    if (spell.id === 'fireball') {
      const damage = Math.max(1, Math.round(10 + game.player.attributes.spirit * 2 - combat.enemy.defense / 2));
      combat.enemy.hp = Math.max(0, combat.enemy.hp - damage);
      combat.enemy.burn = 3;
      combat.log.push(`Boule de feu inflige ${damage} dégâts.`);
    }
    if (spell.heal) game.player.hp = Math.min(stats.maxHp, game.player.hp + spell.heal);
    if (spell.effect === 'shield') combat.playerShield = 2;
    combat.log.push(`Nyra lance ${spell.name}.`);
    combat.submenu = null;
  } else if (type === 'item') {
    const item = RPG_ITEMS[id];
    if (!item || item.type !== 'consumable' || getRPGItemCount(id) <= 0) return;
    removeRPGItem(id);
    const stats = getRPGPlayerStats();
    if (item.heal) game.player.hp = Math.min(stats.maxHp, game.player.hp + item.heal);
    if (item.mp) game.player.mp = Math.min(stats.maxMp, game.player.mp + item.mp);
    if (item.buff === 'attack') combat.attackBuff = 3;
    if (item.buff === 'defense') combat.defenseBuff = 3;
    if (item.buff === 'mp') game.player.mp = Math.min(stats.maxMp, game.player.mp + 20);
    combat.log.push(`Nyra utilise ${item.name}.`);
    combat.submenu = null;
  } else if (type === 'flee') {
    const chance = 0.5 + game.player.attributes.agility * 0.01;
    if (Math.random() < chance) {
      game.combat = null;
      game.screen = 'adventure';
      renderRPG();
      return;
    }
    combat.log.push('La fuite échoue.');
  }
  if (combat.enemy.hp <= 0) {
    winRPGCombat();
    return;
  }
  rpgEnemyTurn();
}

function allocateRPGAttribute(attribute) {
  if (!['force', 'agility', 'spirit', 'vitality'].includes(attribute) || game.player.attributePoints <= 0) return;
  game.player.attributes[attribute] += 1;
  game.player.attributePoints -= 1;
  if (attribute === 'vitality') game.player.hp += 8;
  if (attribute === 'spirit') game.player.mp += 4;
  clampRPGVitals();
  saveRPG();
  renderRPG();
}

function upgradeRPGEquipment(slot) {
  if (!game.rescued.includes('bren') || !['weapon', 'armor'].includes(slot)) return;
  const level = game.player.upgrades[slot];
  if (level >= 5) return;
  const cost = { gold: 20 * (level + 1), minerai: level + 1 };
  if (!canAffordRPG(cost)) return;
  spendRPG(cost);
  game.player.upgrades[slot] += 1;
  clampRPGVitals();
  saveRPG();
  renderRPG();
}

function learnRPGSkill(id) {
  const skill = RPG_SKILLS.find(item => item.id === id);
  if (!game.rescued.includes('tessa') || !skill || game.player.unlockedSkills.includes(id) || game.player.skillPoints <= 0) return;
  game.player.skillPoints -= 1;
  game.player.unlockedSkills.push(id);
  saveRPG();
  renderRPG();
}

function enchantRPGEquipment(slot, runeId) {
  if (!game.rescued.includes('sera') || !['weapon', 'armor', 'charm'].includes(slot)) return;
  const rune = RPG_ITEMS[runeId];
  if (!rune || rune.type !== 'rune' || getRPGItemCount(runeId) <= 0 || game.player.gold < 15) return;
  game.player.gold -= 15;
  removeRPGItem(runeId);
  game.player.enchantments[slot] = rune.element;
  clampRPGVitals();
  saveRPG();
  renderRPG();
}

function learnRPGSpell(id) {
  const spell = RPG_SPELLS.find(item => item.id === id);
  const cost = { gold: 30, composants: 1 };
  if (!game.rescued.includes('orion') || !spell || game.player.knownSpells.includes(id) || !canAffordRPG(cost)) return;
  spendRPG(cost);
  game.player.knownSpells.push(id);
  saveRPG();
  renderRPG();
}

function chooseRPGMetier(id) {
  if (!RPG_METIERS[id] || !game.rescued.includes('milo')) return;
  game.player.metier = id;
  game.player.sousMetier = null;
  saveRPG();
  renderRPG();
}

function chooseRPGSousMetier(id) {
  const metier = RPG_METIERS[game.player.metier];
  if (!metier || !metier.subs.includes(id)) return;
  game.player.sousMetier = id;
  saveRPG();
  renderRPG();
}

function craftRPGItem(id) {
  const metier = RPG_METIERS[game.player.metier];
  if (!metier) return;
  const recipe = metier.recipes.find(item => item.id === id);
  if (!recipe) return;
  const cost = { gold: recipe.gold, minerai: recipe.minerai || 0, herbes: recipe.herbes || 0, composants: recipe.composants || 0, runes: recipe.runes || 0 };
  if (!canAffordRPG(cost)) return;
  spendRPG(cost);
  addRPGItem(id);
  saveRPG();
  renderRPG();
}

function cookRPGRecipe(id) {
  const recipe = RPG_COOKING.find(item => item.id === id);
  if (!recipe || !game.rescued.includes('nana')) return;
  const cost = { gold: recipe.gold, herbes: recipe.herbes, composants: recipe.composants || 0 };
  if (!canAffordRPG(cost)) return;
  spendRPG(cost);
  addRPGItem(id);
  saveRPG();
  renderRPG();
}

function equipRPGItem(id) {
  const item = RPG_ITEMS[id];
  if (!item || !['weapon', 'armor', 'charm'].includes(item.type) || getRPGItemCount(id) <= 0 || !game.rescued.includes('vex')) return;
  game.player.equipment[item.type] = id;
  clampRPGVitals();
  saveRPG();
  renderRPG();
}

function unequipRPGSlot(slot) {
  if (!['armor', 'charm'].includes(slot)) return;
  game.player.equipment[slot] = null;
  clampRPGVitals();
  saveRPG();
  renderRPG();
}

function useRPGItemOutside(id) {
  const item = RPG_ITEMS[id];
  if (!item || item.type !== 'consumable' || getRPGItemCount(id) <= 0) return;
  if (item.buff && item.buff !== 'mp') return;
  const stats = getRPGPlayerStats();
  if (item.heal) game.player.hp = Math.min(stats.maxHp, game.player.hp + item.heal);
  if (item.mp) game.player.mp = Math.min(stats.maxMp, game.player.mp + item.mp);
  if (item.buff === 'mp') game.player.mp = Math.min(stats.maxMp, game.player.mp + 20);
  removeRPGItem(id);
  saveRPG();
  renderRPG();
}

function retryRPG() {
  const stats = getRPGPlayerStats();
  game.player.hp = stats.maxHp;
  game.player.mp = stats.maxMp;
  game.player.gold = Math.max(0, game.player.gold - 10);
  game.screen = 'village';
  saveRPG();
  renderRPG();
}

function handleRPGAction(action, data) {
  const actions = {
    'new-game': startNewRPG,
    continue: loadRPG,
    screen: () => {
      game.screen = data.id;
      renderRPG();
    },
    npc: () => {
      const npc = RPG_NPCS.find(item => item.id === data.id);
      if (!npc || !game.rescued.includes(npc.id)) return;
      game.service = npc.id;
      game.screen = 'service';
      renderRPG();
    },
    'service-back': () => {
      game.service = null;
      game.screen = 'village';
      renderRPG();
    },
    'start-encounter': startRPGEncounter,
    'dialogue-next': advanceRPGDialogue,
    attack: () => rpgCombatAction('attack'),
    'skill-menu': () => {
      game.combat.submenu = 'skills';
      renderRPG();
    },
    'magic-menu': () => {
      game.combat.submenu = 'magic';
      renderRPG();
    },
    'item-menu': () => {
      game.combat.submenu = 'items';
      renderRPG();
    },
    'submenu-back': () => {
      game.combat.submenu = null;
      renderRPG();
    },
    skill: () => rpgCombatAction('skill', data.id),
    magic: () => rpgCombatAction('magic', data.id),
    item: () => rpgCombatAction('item', data.id),
    flee: () => rpgCombatAction('flee'),
    attribute: () => allocateRPGAttribute(data.id),
    'forge-upgrade': () => upgradeRPGEquipment(data.slot),
    'learn-skill': () => learnRPGSkill(data.id),
    enchant: () => enchantRPGEquipment(data.slot, data.rune),
    'learn-spell': () => learnRPGSpell(data.id),
    'choose-metier': () => chooseRPGMetier(data.id),
    'choose-submetier': () => chooseRPGSousMetier(data.id),
    craft: () => craftRPGItem(data.id),
    cook: () => cookRPGRecipe(data.id),
    equip: () => equipRPGItem(data.id),
    unequip: () => unequipRPGSlot(data.slot),
    'use-item': () => useRPGItemOutside(data.id),
    retry: retryRPG,
    menu: () => {
      game.screen = 'menu';
      renderRPG();
    }
  };
  if (actions[action]) actions[action]();
}

rpgContent.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  handleRPGAction(button.dataset.action, button.dataset);
});

renderRPG();
