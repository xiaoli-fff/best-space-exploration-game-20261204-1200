// The six survey ships of the Helix Reach fleet. Starling is the starter; the
// rest are unlocked with research points at any docked station.
export const SHIPS = [
  {
    id: 'starling', name: 'Starling', role: 'Survey skiff', unlock: 0,
    thrust: 1.0, tank: 100, scanRange: 0, yield: 1.0, color: '#7fe7ff',
    blurb: 'Nova Reyes’ own boat: light, honest, and already paid for.',
  },
  {
    id: 'kestrel', name: 'Kestrel', role: 'Fast courier', unlock: 25,
    thrust: 1.35, tank: 90, scanRange: 40, yield: 1.0, color: '#ffd166',
    blurb: 'Built to outrun a storm front. Drinks fuel like it means it.',
  },
  {
    id: 'mule', name: 'Mule', role: 'Ore hauler', unlock: 40,
    thrust: 0.85, tank: 160, scanRange: 0, yield: 1.5, color: '#ff9f6e',
    blurb: 'Slow, stubborn, and always full. The fleet’s favourite mule.',
  },
  {
    id: 'lantern', name: 'Lantern', role: 'Deep scanner', unlock: 55,
    thrust: 1.0, tank: 110, scanRange: 140, yield: 1.0, color: '#c9a7ff',
    blurb: 'Its survey dish hears a planet thinking from a system away.',
  },
  {
    id: 'gull', name: 'Gull', role: 'Long-range runner', unlock: 75,
    thrust: 1.15, tank: 220, scanRange: 60, yield: 1.0, color: '#8dffb0',
    blurb: 'Crosses the Reach on one tank and asks for seconds.',
  },
  {
    id: 'leviathan', name: 'Leviathan', role: 'Flagship surveyor', unlock: 110,
    thrust: 1.2, tank: 200, scanRange: 120, yield: 1.6, color: '#ff7fa5',
    blurb: 'A flying survey station. If it cannot map it, it is not there.',
  },
];

export function shipById(id) {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}
