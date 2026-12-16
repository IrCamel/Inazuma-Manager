import { Injectable } from '@angular/core';
import { Player } from '../models/player.model';
import playersData from '../data/player.json';

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private readonly players: Player[] = playersData.map((player) => {
    const statsAverage =
      (player.stats.attack +
        player.stats.physical +
        player.stats.control +
        player.stats.defense +
        player.stats.speed +
        player.stats.stamina +
        player.stats.grit) /
      7;

    let rarity: Player['rarity'];
    let price: number;

    if (statsAverage <= 54) {
      rarity = 'Base';
      price = 5;
    } else if (statsAverage <= 64) {
      rarity = 'Comune';
      price = 10;
    } else if (statsAverage <= 74) {
      rarity = 'Raro';
      price = 20;
    } else if (statsAverage <= 84) {
      rarity = 'Epico';
      price = 35;
    } else {
      rarity = 'Leggendario';
      price = 55;
    }

    return {
      ...player,
      position: player.position as Player['position'],
      attribute: player.attribute as Player['attribute'],
      rarity,
      price,
    };
  });

  getAllPlayers(): Player[] {
    return this.players;
  }

  getPlayerById(id: number): Player | undefined {
    return this.players.find((player) => player.id === id);
  }

  getAvailablePlayers(ownedPlayerIds: number[]): Player[] {
    return this.players.filter((player) => !ownedPlayerIds.includes(player.id));
  }
}
