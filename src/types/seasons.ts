export enum EExpansion {
  MN = 'MN',
  TWW = 'TWW',
}

export enum ESeason {
  MNS2 = 'MNS2',
  MNS1 = 'MNS1',
  TWWS3 = 'TWWS3',
}

export type TSeason = {
  expansion: EExpansion;
  seasonTierName: string;
  seasonShortName: string;
};

export type TSeasonDisplayData = {
  season: ESeason;

  expansion: EExpansion;
  expansionName: string;

  seasonShortName: string;
  seasonTierName: string;
  seasonImage: string;
};

export type TExpansionDisplayData = {
  expansion: EExpansion;
  expansionName: string;
  expansionImage: string;
  expansionSlimImage: string;
};
