const promptSync = require('prompt-sync')();

interface Player {
    name: string;
    health: number;
    caps: number;
    inventory: string[];
    location: string;
}

interface Enemy {
    name: string;
    health: number;
    damage: number;
}

interface GameLocation {
    name: string;
    description: string;
    options: string[];
}

class Game {
    private player: Player;
    private isRunning: boolean;

    constructor(playerName: string) {
        this.player = {
            name: playerName,
            health: 100,
            caps: 50,
            inventory: ['Stimpak', 'Pistol'],
            location: 'Vault 13'
        };
        this.isRunning = true;
    }

    public start(): void {
        this.displayWelcome();

        while (this.isRunning) {
            this.displayStatus();
            this.handleGameLocation();
        }

        console.log('Thanks for playing, Vault Dweller!');
    }

    private displayWelcome(): void {
        console.log('===================================');
        console.log('   FALLOUT: Wasteland Adventure   ');
        console.log('===================================');
        console.log(`Welcome to the Wasteland, ${this.player.name}!`);
        console.log('The Overseer has sent you into the wasteland...');
        console.log('To survive, you must find the Water Purifier for your vault.');
        console.log('Good luck!\n');
        this.pressEnterToContinue();
    }

    private displayStatus(): void {
        console.log('\n-----------------------------------');
        console.log(`Location: ${this.player.location}`);
        console.log(`HP: ${this.player.health}`);
        console.log(`Caps: ${this.player.caps}`);

        let inventoryDisplay: string = 'Inventory: ';
        for (let i = 0; i < this.player.inventory.length; i++) {
            if (i === this.player.inventory.length -1) {
                inventoryDisplay += this.player.inventory[i];
            } else {
                inventoryDisplay += this.player.inventory[i] + ', ';
            }
        }
        console.log(inventoryDisplay);

        console.log('-----------------------------------\n');
    }


    private handleGameLocation(): void {
        const location: GameLocation = this.getLocationData(this.player.location);
        console.log(`\n${location.description}`);

        for (let i: number = 0; i < location.options.length; i++) {
            console.log(`${i + 1}. ${location.options[i]}`);
        }

        const choice: string = promptSync('What do you do? ') || '0';
        this.processChoice(this.player.location, parseInt(choice));
    }

    private getLocationData(locationName: string): GameLocation {
        const location: { [key: string]: GameLocation } = {
            'Vault 13': {
                name: 'Vault 13',
                description: 'You are in Vault 13, your home. The Overseer has given you a mission to find the Water Purifier.',
                options: ['Leave the vault', 'Check inventory', 'Rest', 'Quit game']
            },
            'Wasteland': {
                name: 'Wasteland',
                description: 'You are in the Wasteland. It is dangerous here, but you must find the Water Purifier.',
                options: ['Explore', 'Go to nearest settlement', 'Return to Vault 13', 'Quit game']
            },
            'Settlement': {
                name: 'The Slog',
                description: 'Welcome to The Slog. This settlement is inhabited by Ghouls.',
                options: ['Trade with the Merchant', 'Talk with the Ghouls', 'Explore the outskirts', 'Leave Settlement']
            },
            'Combat': {
                name: 'Combat Zone',
                description: 'You have encountered an enemy! Prepare for combat.',
                options: ['Attack', 'Use Stimpak', 'Flee']
            }
        };

        if (locationName in location) {
            return location[locationName];
        } else {
            return location['Vault 13'];
        }
    }

        private processChoice(location: string, choice: number): void {
            if (location === 'Vault 13') {
                this.handleVaultChoice(choice);
            } else if (location === 'Wasteland') {
                this.handleWastelandChoice(choice);
            } else if (location === 'Settlement') {
                this.handleSettlementChoice(choice);
            } else if (location === 'Combat') {
                this.handleCombatChoice(choice);
            } else {
                console.log('[ERROR] Invalid location.');
            }
        }

    private handleVaultChoice(choice: number): void {
        if (choice === 1) {
            console.log('[ACTION] You step out of the Vault and into the Wasteland.');
            this.player.location = 'Wasteland';
            this.pressEnterToContinue();
        } else if (choice === 2) {
            this.checkInventory
        } else if (choice === 3) {
            this.rest();
        } else if (choice === 4) {
            console.log('[QUIT] You have chosen the easy way out.');
            this.isRunning = false;
        } else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    }

    private handleWastelandChoice(choice: number): void {
        if (choice === 1) {
            console.log('[ACTION] You explore the Wasteland.');
            this.searchSupplies();
        } else if (choice === 2) {
            console.log('[ACTION] You head to the nearest settlement.');
            this.player.location = 'Settlement';
            this.pressEnterToContinue();
        } else if (choice === 3) {
            console.log('[ACTION] You return to Vault 13.');
            this.player.location = 'Vault 13';
            if (this.hasWaterPurifier()) {
                this.victory();
                return;
            }
            this.pressEnterToContinue();
        } else if (choice === 4) {
            console.log('[QUIT] You have chosen the easy way out.');
            this.isRunning = false;
        } else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    }

    private handleSettlementChoice(choice: number): void {
        if (choice === 1) {
            this.tradeWithMerchant();
        }   else if (choice === 2) {
            this.talkWithGhouls();
        } else if (choice === 3) {
            this.exploreOutskirts();
        } else if (choice === 4) {
            console.log('[ACTION] You leave the settlement and return to the Wasteland.');
            this.player.location = 'Wasteland';
            this.pressEnterToContinue();
        } else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    }

    private handleCombatChoice(choice: number): void {
        const enemy: Enemy = { name: 'Radroach', health: 25, damage: 10 };
        if (choice === 1) {
            this.combat(enemy);
        }   else if (choice === 2) {
            this.useStimpak();
            this.player.health -= enemy.damage;
            console.log(`[COMBAT] The ${enemy.name} hits you for ${enemy.damage} damage. You have ${this.player.health} HP left.`);
            if (this.player.health <= 0) {
                console.log(`[GAME OVER] You were defeated by a ${enemy.name}...`);
                this.gameOver();
            }
        } else if (choice === 3) {
            this.flee();
        } else {
            console.log('[ERROR] Do you even number bro?');
        }
    }

    private searchSupplies(): void {
        console.log('[ACTION] You search the area for supplies.');
        const randomEvent: number = Math.floor(Math.random() * 4);
        if (randomEvent === 0) {
            const capsFound: number = Math.floor(Math.random() * 20) + 10;
            this.player.caps += capsFound;
            console.log(`[FOUND] You found ${capsFound} caps!`);
        } else if (randomEvent === 1) {
            this.player.inventory.push('Stimpak');
            console.log('[FOUND] You found a Stimpak!');
        } else if (randomEvent === 2) {
            this.player.inventory.push('Water Purifier');
            console.log('[FOUND] You found the Water Purifier!, you should return to Vault 13 immediately!');
        } else {
            console.log(`[DANGER] A Radroach scurries towards you!`);
            this.player.location = 'Combat';
            this.pressEnterToContinue();
        }
    }

    private combat(enemy: Enemy): void {
        console.log(`[COMBAT] You engage in combat with a ${enemy.name}!`);

        while (this.player.health > 0 && enemy.health > 0) {
            const playerDamage: number = Math.floor(Math.random() * 20) + 10;
            enemy.health -= playerDamage;

            if (enemy.health > 0) {
                console.log(`[COMBAT] You hit the ${enemy.name} for ${playerDamage} damage. It has ${enemy.health} HP left.`);
            } 

            if (enemy.health <= 0) {
                console.log(`[VICTORY] You have defeated the ${enemy.name}!`);
                const loot: number = Math.floor(Math.random() * 30) + 20;
                this.player.caps += loot;
                console.log(`[LOOT] You found ${loot} caps on the ${enemy.name}.`);
                this.player.location = 'Wasteland';
                this.pressEnterToContinue();
                return;
            }

            this.player.health -= enemy.damage;
            if (this.player.health > 0) {
                console.log(`[COMBAT] The ${enemy.name} hits you for ${enemy.damage} damage. You have ${this.player.health} HP left.`);
            } 
            if (this.player.health <= 0) {
                console.log(`[GAME OVER] You were defeated by a ${enemy.name}...`);
                this.gameOver();
                return;
            }
        }
    }

    private tradeWithMerchant(): void {
        console.log('[MERCHANT] "Hurry up and buy something, stranger!"');
        console.log('1. Stimpak - 25 caps');
        console.log('2. Ammo - 15 caps');
        console.log('3. Never mind');

        const choice: string = promptSync ('Choice: ') || '0';
        if (choice === '1' && this.player.caps >= 25) {
            this.player.inventory.push('Stimpak');
            this.player.caps -= 25;
            console.log('[MERCHANT] "Here is your Stimpak stranger."');
        } else if (choice === '2' && this.player.caps >= 15) {
            this.player.inventory.push('Ammo');
            this.player.caps -= 15;
            console.log('[MERCHANT] "Here is your Ammo stranger."');
        } else if (choice === '3') {
            console.log('[MERCHANT] "Next time do not waste my time and buy something!"');
        } else {
            console.log('[MERCHANT] "Are you trying to pull a fast one on me? Get more caps!"');
        }
        this.pressEnterToContinue();
    }

    private talkWithGhouls(): void {
        const dialogues: string[] = [
            '[GHOUL] "The Wasteland is a harsh place, but we Ghouls have learned to adapt."',
            '[GHOUL] "Not all Ghouls are hostile. Some of us just want to live in peace."',
            '[GHOUL] "If you see a Ghoul in trouble, lend a hand. We remember kindness."'
        ];

        console.log('');
        for(let i = 0; i < dialogues.length; i++) {
            console.log(dialogues[i]);
        }
        this.pressEnterToContinue();
    }

    private exploreOutskirts(): void {
        console.log('[ACTION] You explore the outskirts of the settlement.');
        this.searchSupplies();
    }

    private checkInventory(): void {
        console.log('[INVENTORY] You check your inventory:');
        for (let i = 0; i < this.player.inventory.length; i++) {
            console.log(`- ${this.player.inventory[i]}`);
        }
        this.pressEnterToContinue();
    }

    private rest(): void {
        const healAmount: number = 30;
        const newHealth: number = this.player.health + healAmount;

        if (newHealth > 100) {
            this.player.health = 100;
        } else {
            this.player.health = newHealth;
        }

        console.log(`[REST] You rest and recover ${healAmount} health. Current HP: ${this.player.health}`);
        this.pressEnterToContinue();
    }

    private useStimpak(): void {
        let stimpakIndex: number = -1;
        for (let i: number = 0; i < this.player.inventory.length; i++) {
            if (this.player.inventory[i] === 'Stimpak') {
                stimpakIndex = i;
                break;
            }
        }

        if (stimpakIndex !== -1) {
            this.player.inventory.splice(stimpakIndex, 1);
            const healAmount: number = 40;
            const newHealth: number = this.player.health + healAmount;
            if (newHealth > 100) {
                this.player.health = 100;
            } else {
                this.player.health = newHealth;
            }
            console.log(`[STIMPAK] You use a Stimpak and recover ${healAmount} health. Current HP: ${this.player.health}`);
        } else {
            console.log('[STIMPAK] You do not have any Stimpaks in your inventory.');
        }
        this.pressEnterToContinue();
    }

    private flee (): void {
        const escapeChance: number = Math.random();

        if (escapeChance > 0.5) {
            console.log('[ESCAPE] You successfully fled from combat!');
            this.player.location = 'Wasteland';
        } else {
            console.log('[FAIL] You failed to flee! The enemy attacks you as you try to escape.');
            const enemyDamage: number = 10;
            this.player.health -= enemyDamage;
            console.log(`[COMBAT] You take ${enemyDamage} damage while fleeing. Current HP: ${this.player.health}`);
            if (this.player.health <= 0) {
                console.log(`[GAME OVER] You were defeated while trying to flee...`);
                this.gameOver();
            }
        }
        this.pressEnterToContinue();
    }

    private hasWaterPurifier(): boolean {
        for (let i: number = 0; i < this.player.inventory.length; i++) {
            if (this.player.inventory[i] === 'Water Purifier') {
                return true;
            }
        }
        return false;
    }

    private victory(): void {
        console.log(`\n VICTORY! ${this.player.name} recovered the Water Purifier! \n`);
        this.isRunning = false;
        this.pressEnterToContinue();
    }

    private gameOver(): void {
        console.log('\n===============================');
        console.log('         GAME OVER             ');
        console.log('===============================\n');
        this.isRunning = false;
    }

    private pressEnterToContinue(): void {
        promptSync('Press Enter to continue...');
        console.clear();
    }
}

function main(): void {
    console.clear();
    const playerName: string = promptSync('[OVERSEER] "What is your name Vault Dweller?" ') || 'Vault Dweller';
    const game: Game = new Game(playerName);
    game.start();
}

main();
