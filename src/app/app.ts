import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Player, PlayerPosition } from './models/player.model';
import { PlayerService } from './services/player.service';

type GameSection = 'home' | 'squad' | 'market' | 'club';

type GameScreen = 'menu' | 'setup' | 'career';

interface FormationSlot {
  position: PlayerPosition;
  label: string;
  left: number;
  top: number;
  player: Player | null;
}

interface TeamLogo {
  name: string;
  path: string;
}

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('inazuma-manager');

  private readonly playerService = inject(PlayerService);

  // SCHERMATE PRINCIPALI

  protected readonly gameScreen = signal<GameScreen>('menu');

  protected readonly activeSection = signal<GameSection>('home');

  protected openNewGame(): void {
    this.gameScreen.set('setup');
  }

  protected backToMenu(): void {
    this.gameScreen.set('menu');
  }

  // CREAZIONE SQUADRA

  protected readonly teamName = signal('');

  protected readonly selectedLogo = signal<string | null>(null);

  protected readonly setupMessage = signal('');

  protected readonly teamLogos: TeamLogo[] = [
    { name: 'Fire Dragon', path: '/logos/fire_dragon_logo.png' },
    { name: 'Orfeo', path: '/logos/orfeo_logo.png' },
    { name: 'Kirkwood', path: '/logos/Kirkwood_logo.png' },
    { name: 'Otaku', path: '/logos/Otaku_logo.png' },
    { name: 'Wild', path: '/logos/Wild_logo.png' },
    { name: 'Piston Berryz', path: '/logos/piston_berryz_logo.png' },
    { name: 'Neo Japan', path: '/logos/neo_japan_logo.png' },
    { name: 'Farm', path: '/logos/farm_logo.png' },
    { name: 'Brainwashing', path: '/logos/Brainwashing_logo.png' },
    { name: 'Occult', path: '/logos/Occult_logo.png' },
    { name: 'Ogre', path: '/logos/ogre_logo.png' },
    { name: 'Raimon', path: '/logos/Raimon_logo.png' },
    { name: 'Shuriken', path: '/logos/shuriken_logo.png' },
    { name: 'Zeus', path: '/logos/Zeus_logo.png' },
    { name: 'Inazuma Japan', path: '/logos/inazuma_japan_logo.png' },
    { name: 'Royal Academy', path: '/logos/royal_academy_logo.png' },
  ];

  protected setTeamName(value: string): void {
    this.teamName.set(value.slice(0, 20));
    this.setupMessage.set('');
  }

  protected selectTeamLogo(path: string): void {
    this.selectedLogo.set(path);
    this.setupMessage.set('');
  }

  protected startCareer(): void {
    if (!this.teamName().trim()) {
      this.setupMessage.set('Inserisci il nome della tua squadra!');
      return;
    }

    if (!this.selectedLogo()) {
      this.setupMessage.set('Seleziona uno stemma per la tua squadra!');
      return;
    }

    this.activeSection.set('home');
    this.gameScreen.set('career');
  }

  // ECONOMIA E ROSA

  protected readonly budget = signal(250);

  protected readonly squad = signal<Player[]>([]);

  // GIOCATORE SELEZIONATO PER LA SCHEDA DETTAGLIATA

  protected readonly selectedPlayer = signal<Player | null>(null);

  protected openPlayerDetails(player: Player): void {
    this.selectedPlayer.set(player);
  }

  protected closePlayerDetails(): void {
    this.selectedPlayer.set(null);
  }

  // MERCATO

  private readonly marketSize = 8;

  protected readonly marketPlayers = signal<Player[]>(this.generateMarket());

  protected readonly marketMessage = signal('');

  protected readonly marketRotation = signal(1);

  // FILTRI MERCATO

  protected readonly marketSearch = signal('');

  protected readonly marketPositionFilter = signal('Tutti');

  protected readonly marketAttributeFilter = signal('Tutti');

  protected readonly marketRarityFilter = signal('Tutte');

  protected setSection(section: GameSection): void {
    this.activeSection.set(section);
    this.marketMessage.set('');
  }

  // AGGIORNAMENTO FILTRI

  protected setMarketSearch(value: string): void {
    this.marketSearch.set(value);
  }

  protected setMarketPosition(value: string): void {
    this.marketPositionFilter.set(value);
  }

  protected setMarketAttribute(value: string): void {
    this.marketAttributeFilter.set(value);
  }

  protected setMarketRarity(value: string): void {
    this.marketRarityFilter.set(value);
  }

  protected resetMarketFilters(): void {
    this.marketSearch.set('');
    this.marketPositionFilter.set('Tutti');
    this.marketAttributeFilter.set('Tutti');
    this.marketRarityFilter.set('Tutte');
  }

  // GIOCATORI FILTRATI

  protected filteredMarketPlayers(): Player[] {
    const search = this.marketSearch().trim().toLowerCase();
    const position = this.marketPositionFilter();
    const attribute = this.marketAttributeFilter();
    const rarity = this.marketRarityFilter();

    return this.marketPlayers().filter((player) => {
      const matchesSearch =
        search === '' ||
        player.name.toLowerCase().includes(search) ||
        player.team.toLowerCase().includes(search);

      const matchesPosition = position === 'Tutti' || player.position === position;

      const matchesAttribute = attribute === 'Tutti' || player.attribute === attribute;

      const matchesRarity = rarity === 'Tutte' || player.rarity === rarity;

      return matchesSearch && matchesPosition && matchesAttribute && matchesRarity;
    });
  }

  // GENERAZIONE MERCATO

  private generateMarket(): Player[] {
    const ownedIds = this.squad().map((player) => player.id);

    const availablePlayers = this.playerService.getAvailablePlayers(ownedIds);

    return [...availablePlayers].sort(() => Math.random() - 0.5).slice(0, this.marketSize);
  }

  // ROTAZIONE MERCATO

  protected refreshMarket(): void {
    const currentIds = this.marketPlayers().map((player) => player.id);

    const availablePlayers = this.generateMarket().filter(
      (player) => !currentIds.includes(player.id),
    );

    if (availablePlayers.length === 0) {
      this.marketMessage.set('Non ci sono altri giocatori da mostrare!');
      return;
    }

    this.marketPlayers.set(availablePlayers);
    this.marketRotation.update((rotation) => rotation + 1);
    this.marketMessage.set('Il mercato è stato aggiornato!');
    this.resetMarketFilters();
  }

  // ACQUISTO GIOCATORI

  protected buyPlayer(player: Player): void {
    if (this.squad().length >= 16) {
      this.marketMessage.set('La tua rosa è già completa!');
      return;
    }

    if (this.budget() < player.price) {
      this.marketMessage.set('Non hai abbastanza crediti!');
      return;
    }

    if (this.squad().some((ownedPlayer) => ownedPlayer.id === player.id)) {
      this.marketMessage.set('Hai già acquistato questo giocatore!');
      return;
    }

    this.squad.update((currentSquad) => [...currentSquad, player]);

    this.budget.update((currentBudget) => currentBudget - player.price);

    this.marketPlayers.update((currentMarket) =>
      currentMarket.filter((marketPlayer) => marketPlayer.id !== player.id),
    );

    this.marketMessage.set(`${player.name} è entrato a far parte della tua squadra!`);
  }

  // DATI DELLA ROSA

  protected goalkeeperCount(): number {
    return this.squad().filter((player) => player.position === 'GK').length;
  }

  protected squadProgress(): number {
    return Math.round((this.squad().length / 16) * 100);
  }

  protected goalkeeperProgress(): number {
    return Math.min(100, Math.round((this.goalkeeperCount() / 2) * 100));
  }

  protected positionLabel(position: string): string {
    const labels: Record<string, string> = {
      GK: 'POR',
      DF: 'DIF',
      MF: 'CEN',
      FW: 'ATT',
    };

    return labels[position] ?? position;
  }

  // TECNICHE DISPONIBILI IN BASE ALLA RARITÀ

  protected visibleTechniques(player: Player): string[] {
    let limit = 2;

    switch (player.rarity) {
      case 'Base':
      case 'Comune':
        limit = 2;
        break;

      case 'Raro':
        limit = 3;
        break;

      case 'Epico':
        limit = 4;
        break;

      case 'Leggendario':
        limit = 5;
        break;
    }

    return player.techniques.slice(0, limit);
  }

  protected rarityClass(rarity: string): string {
    return 'rarity-' + rarity.toLowerCase();
  }

  // FORMAZIONE AUTOMATICA 4-3-3

  protected startingLineup(): FormationSlot[] {
    const slots: Omit<FormationSlot, 'player'>[] = [
      { position: 'FW', label: 'ATT', left: 25, top: 17 },
      { position: 'FW', label: 'ATT', left: 50, top: 17 },
      { position: 'FW', label: 'ATT', left: 75, top: 17 },

      { position: 'MF', label: 'CEN', left: 25, top: 43 },
      { position: 'MF', label: 'CEN', left: 50, top: 43 },
      { position: 'MF', label: 'CEN', left: 75, top: 43 },

      { position: 'DF', label: 'DIF', left: 15, top: 68 },
      { position: 'DF', label: 'DIF', left: 38, top: 68 },
      { position: 'DF', label: 'DIF', left: 62, top: 68 },
      { position: 'DF', label: 'DIF', left: 85, top: 68 },

      { position: 'GK', label: 'POR', left: 50, top: 91 },
    ];

    const availablePlayers = [...this.squad()].sort((a, b) => b.overall - a.overall);

    const selectedPlayers: (Player | null)[] = [];

    for (const slot of slots) {
      const selectedIndex = availablePlayers.findIndex(
        (player) => player.position === slot.position,
      );

      if (selectedIndex !== -1) {
        selectedPlayers.push(availablePlayers.splice(selectedIndex, 1)[0]);
      } else {
        selectedPlayers.push(null);
      }
    }

    return slots.map((slot, index) => ({
      ...slot,
      player: selectedPlayers[index],
    }));
  }

  // PANCHINA AUTOMATICA

  protected benchPlayers(): Player[] {
    const starters = this.startingLineup()
      .filter((slot) => slot.player !== null)
      .map((slot) => slot.player!.id);

    const availablePlayers = this.squad()
      .filter((player) => !starters.includes(player.id))
      .sort((a, b) => b.overall - a.overall);

    const benchRoles: PlayerPosition[] = ['GK', 'DF', 'MF', 'MF', 'FW'];

    const bench: Player[] = [];

    for (const role of benchRoles) {
      const selectedIndex = availablePlayers.findIndex((player) => player.position === role);

      if (selectedIndex !== -1) {
        bench.push(availablePlayers.splice(selectedIndex, 1)[0]);
      }
    }

    return bench;
  }
}
