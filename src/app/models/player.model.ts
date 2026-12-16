export type PlayerPosition = 'GK' | 'DF' | 'MF' | 'FW';

export type PlayerAttribute = 'Fuoco' | 'Vento' | 'Albero' | 'Montagna';

export type PlayerRarity = 'Base' | 'Comune' | 'Raro' | 'Epico' | 'Leggendario';

export interface Player {
  id: number;
  name: string;
  team: string;

  position: PlayerPosition;
  attribute: PlayerAttribute;

  pe: number;
  pt: number;

  stats: {
    attack: number;
    physical: number;
    control: number;
    defense: number;
    speed: number;
    stamina: number;
    grit: number;
  };

  techniques: string[];

  overall: number;
  rarity: PlayerRarity;
  price: number;
}
