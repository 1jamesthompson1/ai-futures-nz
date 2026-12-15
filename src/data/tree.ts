export interface TreeBranch {
  title: string;
  summary: string;
  /** True for the placeholder row that shows more branches are still undecided. */
  undecided?: boolean;
}

export interface GlobalSituation {
  id: 'halts' | 'slows' | 'takeoff';
  title: string;
  summary: string;
  branches: TreeBranch[];
}

/**
 * The homepage tree starts with three global situations and works down into
 * what New Zealand could do in each. Most branches are still undecided —
 * edit this file to add, rename or remove them.
 */
export const SITUATIONS: GlobalSituation[] = [
  {
    id: 'halts',
    title: 'Progress halts',
    summary: 'Frontier AI progress stalls or plateaus before transformative systems arrive.',
    branches: [
      {
        title: 'Put guardrails in place',
        summary: 'Use the pause to set durable local rules for safety and accountability.',
      },
      {
        title: 'Get ready to coordinate',
        summary: 'Build the relationships and institutions needed if progress restarts.',
      },
      {
        title: 'More branches to be mapped',
        summary: '',
        undecided: true,
      },
    ],
  },
  {
    id: 'slows',
    title: 'Progress slows down',
    summary: 'Progress continues, but slowly enough for institutions to adapt.',
    branches: [
      {
        title: 'Lead by example',
        summary: 'Establish local best practice in safety, capability and public use.',
      },
      {
        title: 'Advocate for safety',
        summary: 'Push for strong safety norms and coordination in international forums.',
      },
      {
        title: 'Build the middle ground',
        summary: 'Act as a trusted bridge between larger AI powers.',
      },
      {
        title: 'More branches to be mapped',
        summary: '',
        undecided: true,
      },
    ],
  },
  {
    id: 'takeoff',
    title: 'Progress has rapid take-off',
    summary: 'Capability accelerates faster than institutions can respond.',
    branches: [
      {
        title: 'Call for a pause',
        summary: 'Raise public awareness and push for coordinated international restraint.',
      },
      {
        title: 'Mediate de-escalation',
        summary: "Use New Zealand's voice to keep channels open between major powers.",
      },
      {
        title: 'Protect what matters',
        summary: 'Shield essential services, institutions and communities from the worst outcomes.',
      },
      {
        title: 'More branches to be mapped',
        summary: '',
        undecided: true,
      },
    ],
  },
];
