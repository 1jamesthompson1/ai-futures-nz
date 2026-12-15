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
    summary:
      'Frontier AI progress stalls — because of moratoriums, a financial collapse or simply unsuccessful technological development.',
  },
  {
    id: 'slows',
    title: 'Progress slows down',
    summary:
      'Progress slows because of weaker versions of those same forces, leaving many years to adapt.',
  },
  {
    id: 'takeoff',
    title: 'Progress has rapid take-off',
    summary: 'A significant explosion of capabilities happens within a few years.',
  },
];
