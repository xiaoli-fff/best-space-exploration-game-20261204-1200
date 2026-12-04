// Missions, story arcs and upgrades. Every count here is real: 24 missions in
// 5 arcs, 18 upgrades, and the mission kinds are the ones world.js checks.

// kind: scan | visit | mine | deliver | survey | systems | homecoming
export const MISSIONS = [
  // Arc 1 — The First Signal
  { id: 'm01', arc: 'arc1', title: 'First Light', kind: 'scan', target: 'aurelia', need: 1, research: 8, ore: 0, text: 'Scan Aurelia, the fleet’s home world, and calibrate the dish.' },
  { id: 'm02', arc: 'arc1', title: 'Blue Water', kind: 'visit', target: 'brine', need: 1, research: 6, ore: 4, text: 'Fly to Brine and skim its storm-lit oceans.' },
  { id: 'm03', arc: 'arc1', title: 'The Spire Answers', kind: 'scan', target: 'sable', need: 1, research: 14, ore: 0, text: 'Scan Sable. Something on its surface is signalling back.' },
  { id: 'm04', arc: 'arc1', title: 'Helix Census', kind: 'survey', target: 'helix', need: 4, research: 16, ore: 8, text: 'Scan all four worlds of the Helix Reach system.' },
  // Arc 2 — Lost Colony
  { id: 'm05', arc: 'arc2', title: 'Empty Streets', kind: 'visit', target: 'hollow', need: 1, research: 8, ore: 0, text: 'Reach Hollow, where a colony went quiet twenty years ago.' },
  { id: 'm06', arc: 'arc2', title: 'Old Colony', kind: 'scan', target: 'hollow', need: 1, research: 14, ore: 0, text: 'Scan Hollow’s ruins and read what the colonists left behind.' },
  { id: 'm07', arc: 'arc2', title: 'Supply Run', kind: 'deliver', target: 'dock', need: 30, research: 10, ore: 0, text: 'Deliver 30 ore to Starling Dock so the colony ship can refit.' },
  { id: 'm08', arc: 'arc2', title: 'Dead World', kind: 'scan', target: 'thren', need: 1, research: 12, ore: 0, text: 'Scan Thren, the ruin world at the edge of Far Ember.' },
  // Arc 3 — Storm Riders
  { id: 'm09', arc: 'arc3', title: 'Big Weather', kind: 'visit', target: 'mira', need: 1, research: 8, ore: 0, text: 'Fly into the cloud decks of Mira, the giant of Vesper Belt.' },
  { id: 'm10', arc: 'arc3', title: 'Cloud Scoop', kind: 'scoop', target: 'mira', need: 1, research: 12, ore: 0, text: 'Scoop fuel from Mira’s upper clouds — free gas, rough ride.' },
  { id: 'm11', arc: 'arc3', title: 'Forty Tons', kind: 'mine', target: null, need: 40, research: 12, ore: 10, text: 'Mine 40 ore in total from the Reach’s asteroid fields.' },
  { id: 'm12', arc: 'arc3', title: 'Ember Run', kind: 'visit', target: 'ember', need: 1, research: 10, ore: 0, text: 'Cross the lava-lit dark to Ember and live to log it.' },
  // Arc 4 — The Vault
  { id: 'm13', arc: 'arc4', title: 'Open the Vault', kind: 'scan', target: 'thren', need: 1, research: 18, ore: 0, text: 'Scan the Vault of Thren — a door older than the fleet.' },
  { id: 'm14', arc: 'arc4', title: 'White Silence', kind: 'scan', target: 'glace', need: 1, research: 12, ore: 0, text: 'Scan Glace, the ice world that never thaws.' },
  { id: 'm15', arc: 'arc4', title: 'Ember Census', kind: 'survey', target: 'ember-sys', need: 4, research: 18, ore: 8, text: 'Scan all four worlds of the Far Ember system.' },
  { id: 'm16', arc: 'arc4', title: 'Ash and Fire', kind: 'scan', target: 'cinder', need: 1, research: 10, ore: 0, text: 'Scan Cinder, the volcano world of Helix Reach.' },
  // Arc 5 — Bring Them Home
  { id: 'm17', arc: 'arc5', title: 'Vesper Census', kind: 'survey', target: 'vesper', need: 4, research: 18, ore: 8, text: 'Scan all four worlds of the Vesper Belt system.' },
  { id: 'm18', arc: 'arc5', title: 'Relay Stocked', kind: 'deliver', target: 'relay', need: 50, research: 14, ore: 0, text: 'Deliver 50 ore to Relay K-7 so the deep relay stays lit.' },
  { id: 'm19', arc: 'arc5', title: 'Cold Shoulder', kind: 'scan', target: 'tarn', need: 1, research: 10, ore: 0, text: 'Scan Tarn, the frozen shoulder of Helix Reach.' },
  { id: 'm20', arc: 'arc5', title: 'Desert Crown', kind: 'scan', target: 'vesper-prime', need: 1, research: 12, ore: 0, text: 'Scan Vesper Prime, the desert capital of the Belt.' },
  { id: 'm21', arc: 'arc5', title: 'Eighty Tons', kind: 'mine', target: null, need: 80, research: 16, ore: 12, text: 'Mine 80 ore in total. The fleet eats metal.' },
  { id: 'm22', arc: 'arc5', title: 'Three Systems', kind: 'systems', target: null, need: 3, research: 16, ore: 0, text: 'Visit all three star systems: Helix Reach, Vesper Belt, Far Ember.' },
  { id: 'm23', arc: 'arc5', title: 'Little Giant', kind: 'scan', target: 'wisp', need: 1, research: 12, ore: 0, text: 'Scan Wisp, the small gas world drifting over Far Ember.' },
  { id: 'm24', arc: 'arc5', title: 'The Long Way Home', kind: 'homecoming', target: 'dock', need: 12, research: 25, ore: 20, text: 'With 12 worlds scanned, dock at Starling Dock and bring the survey home.' },
];

export const STORY_ARCS = [
  { id: 'arc1', name: 'The First Signal', blurb: 'A signal from Sable sets the survey in motion.' },
  { id: 'arc2', name: 'Lost Colony', blurb: 'Twenty years of silence on Hollow. Find out why.' },
  { id: 'arc3', name: 'Storm Riders', blurb: 'Fuel is a decision. Learn to steal it from giants.' },
  { id: 'arc4', name: 'The Vault', blurb: 'A door on Thren, older than the fleet itself.' },
  { id: 'arc5', name: 'Bring Them Home', blurb: 'Map every world, stock every relay, come home.' },
];

export function arcOf(mission) {
  return STORY_ARCS.find((a) => a.id === mission.arc);
}

// Upgrades sold at any docked station. effect keys are read by resources.js.
export const UPGRADES = [
  { id: 'u01', name: 'Ion Thruster', cost: 12, effect: 'thrust', value: 0.25, desc: '+25% thrust. The ship stops arguing with inertia.' },
  { id: 'u02', name: 'Burner Coils', cost: 18, effect: 'thrust', value: 0.25, desc: '+25% thrust. Hotter, louder, faster.' },
  { id: 'u03', name: 'Cruise Drive', cost: 22, effect: 'speed', value: 0.2, desc: '+20% top speed. Long legs for long routes.' },
  { id: 'u04', name: 'Aux Tank', cost: 10, effect: 'tank', value: 40, desc: '+40 max fuel. Room for one more bad decision.' },
  { id: 'u05', name: 'Deep Tank', cost: 16, effect: 'tank', value: 40, desc: '+40 max fuel. Cross the dark without counting.' },
  { id: 'u06', name: 'Cryo Tank', cost: 24, effect: 'tank', value: 60, desc: '+60 max fuel. Cold, dense, and worth every point.' },
  { id: 'u07', name: 'Long Scanner', cost: 10, effect: 'scanRange', value: 60, desc: '+60 scan range. Spot trouble before it spots you.' },
  { id: 'u08', name: 'Deep Scanner', cost: 16, effect: 'scanSpeed', value: 0.35, desc: 'Scans 35% faster. Less loitering over strange worlds.' },
  { id: 'u09', name: 'Survey Suite', cost: 20, effect: 'research', value: 2, desc: '+2 research per scan. The dish pays for itself.' },
  { id: 'u10', name: 'Laser Drill', cost: 10, effect: 'yield', value: 0.5, desc: '+50% ore per rock. Cuts like the name promises.' },
  { id: 'u11', name: 'Heavy Drill', cost: 18, effect: 'yield', value: 0.5, desc: '+50% ore per rock. Bring a bigger bucket.' },
  { id: 'u12', name: 'Ore Magnet', cost: 14, effect: 'mineRange', value: 40, desc: '+40 mining range. Rocks come to you, almost.' },
  { id: 'u13', name: 'Hull Plating', cost: 12, effect: 'crew', value: 1, desc: '+1 crew berth. Room for one more pair of hands.' },
  { id: 'u14', name: 'Shield Mesh', cost: 16, effect: 'crew', value: 1, desc: '+1 crew berth. Storms bounce off; crew stays aboard.' },
  { id: 'u15', name: 'Med Bay', cost: 14, effect: 'crew', value: 1, desc: '+1 crew berth. Patch them up and send them back out.' },
  { id: 'u16', name: 'Cargo Racks', cost: 10, effect: 'tank', value: 20, desc: '+20 max fuel, traded as cargo space. Flexible.' },
  { id: 'u17', name: 'Trade Ledger', cost: 18, effect: 'research', value: 1, desc: '+1 research per scan. Every deal teaches something.' },
  { id: 'u18', name: 'Crew Quarters', cost: 20, effect: 'crew', value: 2, desc: '+2 crew berths. A full survey crew, finally.' },
];

export function upgradeById(id) {
  return UPGRADES.find((u) => u.id === id);
}
