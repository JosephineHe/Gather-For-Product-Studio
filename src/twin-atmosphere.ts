type AtmosphereMatch = { points: number; reason: string };

// Editorial comparisons follow the Rule of Thirds 15-point atmosphere scale.
const sriPraPhaiMatches: Record<string, AtmosphereMatch> = {
  'saranrom-thai': {
    points: 12,
    reason: 'Both suit a casual, family-style Thai dinner. Saranrom’s smaller dining room feels more intimate than SriPraPhai’s courtyard setting.',
  },
  'ayada-thai-elmhurst': {
    points: 13,
    reason: 'Ayada’s casual dining rooms are also suited to groups sharing dishes. SriPraPhai adds a garden dining option.',
  },
  'chao-thai': {
    points: 10,
    reason: 'Both offer casual Thai dining. Chao Thai’s tiny dining room is better suited to a small party than SriPraPhai’s roomier setting.',
  },
  'zaab-zaab-elmhurst': {
    points: 12,
    reason: 'Both suit a casual group meal built around shared plates. Zaab Zaab’s colorful dining room offers a different setting from SriPraPhai’s courtyard.',
  },
};

export function twinAtmosphere(referenceId: string, candidateId: string): AtmosphereMatch | undefined {
  if (referenceId === 'sripraphai') return sriPraPhaiMatches[candidateId];
  if (candidateId === 'sripraphai') return sriPraPhaiMatches[referenceId];
}
