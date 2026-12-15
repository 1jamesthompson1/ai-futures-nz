export interface GlobalSituation {
  id: 'halts' | 'slows' | 'takeoff';
  title: string;
  summary: string;
}

/**
 * The tree starts with three global situations. What New Zealand can do in
 * each one is still undecided — branches will be added here once they exist.
 */
export const SITUATIONS: GlobalSituation[] = [
  {
    id: 'halts',
    title: 'Progress halts',
    summary: 'Frontier AI progress stalls or plateaus before transformative systems arrive.',
  },
  {
    id: 'slows',
    title: 'Progress slows down',
    summary: 'Progress continues, but slowly enough for institutions to adapt.',
  },
  {
    id: 'takeoff',
    title: 'Progress has rapid take-off',
    summary: 'Capability accelerates faster than institutions can respond.',
  },
];
