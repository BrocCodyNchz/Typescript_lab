var promptSync = require('prompt-sync')();
var Game = /** @class */ (function () {
    function Game(playerName) {
        this.player = {
            name: playerName,
            health: 100,
            caps: 50,
            inventory: ['Stimpak', 'Pistol'],
            location: 'Vault 13'
        };
        this.isRunning = true;
    }
    Game.prototype.start = function () {
        this.displayWelcome();
        while (this.isRunning) {
            this.displayStatus();
            this.handleGameLocation();
        }
        console.log('Thanks for playing, Vault Dweller!');
    };
    Game.prototype.displayWelcome = function () {
        console.log('===================================');
        console.log('   FALLOUT: Wasteland Adventure   ');
        console.log('===================================');
        console.log("Welcome to the Wasteland, ".concat(this.player.name, "!"));
        console.log('The Overseer has sent you into the wasteland...');
        console.log('To survive, you must find the Water Purifier for your vault.');
        console.log('Good luck!\n');
        this.pressEnterToContinue();
    };
    Game.prototype.displayStatus = function () {
        console.log('\n-----------------------------------');
        console.log("Location: ".concat(this.player.location));
        console.log("HP: ".concat(this.player.health));
        console.log("Caps: ".concat(this.player.caps));
        var inventoryDisplay = 'Inventory: ';
        for (var i = 0; i < this.player.inventory.length; i++) {
            if (i === this.player.inventory.length - 1) {
                inventoryDisplay += this.player.inventory[i];
            }
            else {
                inventoryDisplay += this.player.inventory[i] + ', ';
            }
        }
        console.log(inventoryDisplay);
        console.log('-----------------------------------\n');
    };
    Game.prototype.handleGameLocation = function () {
        var location = this.getLocationData(this.player.location);
        console.log("\n".concat(location.description));
        for (var i = 0; i < location.options.length; i++) {
            console.log("".concat(i + 1, ". ").concat(location.options[i]));
        }
        var choice = promptSync('What do you do? ') || '0';
        this.processChoice(this.player.location, parseInt(choice));
    };
    Game.prototype.getLocationData = function (locationName) {
        var location = {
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
        }
        else {
            return location['Vault 13'];
        }
    };
    Game.prototype.processChoice = function (location, choice) {
        if (location === 'Vault 13') {
            this.handleVaultChoice(choice);
        }
        else if (location === 'Wasteland') {
            this.handleWastelandChoice(choice);
        }
        else if (location === 'Settlement') {
            this.handleSettlementChoice(choice);
        }
        else if (location === 'Combat') {
            this.handleCombatChoice(choice);
        }
        else {
            console.log('[ERROR] Invalid location.');
        }
    };
    Game.prototype.handleVaultChoice = function (choice) {
        if (choice === 1) {
            console.log('[ACTION] You step out of the Vault and into the Wasteland.');
            this.player.location = 'Wasteland';
            this.pressEnterToContinue();
        }
        else if (choice === 2) {
            this.checkInventory;
        }
        else if (choice === 3) {
            this.rest();
        }
        else if (choice === 4) {
            console.log('[QUIT] You have chosen the easy way out.');
            this.isRunning = false;
        }
        else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    };
    Game.prototype.handleWastelandChoice = function (choice) {
        if (choice === 1) {
            console.log('[ACTION] You explore the Wasteland.');
            this.searchSupplies();
        }
        else if (choice === 2) {
            console.log('[ACTION] You head to the nearest settlement.');
            this.player.location = 'Settlement';
            this.pressEnterToContinue();
        }
        else if (choice === 3) {
            console.log('[ACTION] You return to Vault 13.');
            this.player.location = 'Vault 13';
            if (this.hasWaterPurifier()) {
                this.victory();
                return;
            }
            this.pressEnterToContinue();
        }
        else if (choice === 4) {
            console.log('[QUIT] You have chosen the easy way out.');
            this.isRunning = false;
        }
        else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    };
    Game.prototype.handleSettlementChoice = function (choice) {
        if (choice === 1) {
            this.tradeWithMerchant();
        }
        else if (choice === 2) {
            this.talkWithGhouls();
        }
        else if (choice === 3) {
            this.exploreOutskirts();
        }
        else if (choice === 4) {
            console.log('[ACTION] You leave the settlement and return to the Wasteland.');
            this.player.location = 'Wasteland';
            this.pressEnterToContinue();
        }
        else {
            console.log('[ERROR] Invalid choice. Please try again.');
        }
    };
    Game.prototype.handleCombatChoice = function (choice) {
        var enemy = { name: 'Radroach', health: 25, damage: 10 };
        if (choice === 1) {
            this.combat(enemy);
        }
        else if (choice === 2) {
            this.useStimpak();
            this.player.health -= enemy.damage;
            console.log("[COMBAT] The ".concat(enemy.name, " hits you for ").concat(enemy.damage, " damage. You have ").concat(this.player.health, " HP left."));
            if (this.player.health <= 0) {
                console.log("[GAME OVER] You were defeated by a ".concat(enemy.name, "..."));
                this.gameOver();
            }
        }
        else if (choice === 3) {
            this.flee();
        }
        else {
            console.log('[ERROR] Do you even number bro?');
        }
    };
    Game.prototype.searchSupplies = function () {
        console.log('[ACTION] You search the area for supplies.');
        var randomEvent = Math.floor(Math.random() * 4);
        if (randomEvent === 0) {
            var capsFound = Math.floor(Math.random() * 20) + 10;
            this.player.caps += capsFound;
            console.log("[FOUND] You found ".concat(capsFound, " caps!"));
        }
        else if (randomEvent === 1) {
            this.player.inventory.push('Stimpak');
            console.log('[FOUND] You found a Stimpak!');
        }
        else if (randomEvent === 2) {
            this.player.inventory.push('Water Purifier');
            console.log('[FOUND] You found the Water Purifier!, you should return to Vault 13 immediately!');
        }
        else {
            console.log("[DANGER] A Radroach scurries towards you!");
            this.player.location = 'Combat';
            this.pressEnterToContinue();
        }
    };
    Game.prototype.combat = function (enemy) {
        console.log("[COMBAT] You engage in combat with a ".concat(enemy.name, "!"));
        while (this.player.health > 0 && enemy.health > 0) {
            var playerDamage = Math.floor(Math.random() * 20) + 10;
            enemy.health -= playerDamage;
            if (enemy.health > 0) {
                console.log("[COMBAT] You hit the ".concat(enemy.name, " for ").concat(playerDamage, " damage. It has ").concat(enemy.health, " HP left."));
            }
            if (enemy.health <= 0) {
                console.log("[VICTORY] You have defeated the ".concat(enemy.name, "!"));
                var loot = Math.floor(Math.random() * 30) + 20;
                this.player.caps += loot;
                console.log("[LOOT] You found ".concat(loot, " caps on the ").concat(enemy.name, "."));
                this.player.location = 'Wasteland';
                this.pressEnterToContinue();
                return;
            }
            this.player.health -= enemy.damage;
            if (this.player.health > 0) {
                console.log("[COMBAT] The ".concat(enemy.name, " hits you for ").concat(enemy.damage, " damage. You have ").concat(this.player.health, " HP left."));
            }
            if (this.player.health <= 0) {
                console.log("[GAME OVER] You were defeated by a ".concat(enemy.name, "..."));
                this.gameOver();
                return;
            }
        }
    };
    Game.prototype.tradeWithMerchant = function () {
        console.log('[MERCHANT] "Hurry up and buy something, stranger!"');
        console.log('1. Stimpak - 25 caps');
        console.log('2. Ammo - 15 caps');
        console.log('3. Never mind');
        var choice = promptSync('Choice: ') || '0';
        if (choice === '1' && this.player.caps >= 25) {
            this.player.inventory.push('Stimpak');
            this.player.caps -= 25;
            console.log('[MERCHANT] "Here is your Stimpak stranger."');
        }
        else if (choice === '2' && this.player.caps >= 15) {
            this.player.inventory.push('Ammo');
            this.player.caps -= 15;
            console.log('[MERCHANT] "Here is your Ammo stranger."');
        }
        else if (choice === '3') {
            console.log('[MERCHANT] "Next time do not waste my time and buy something!"');
        }
        else {
            console.log('[MERCHANT] "Are you trying to pull a fast one on me? Get more caps!"');
        }
        this.pressEnterToContinue();
    };
    Game.prototype.talkWithGhouls = function () {
        var dialogues = [
            '[GHOUL] "The Wasteland is a harsh place, but we Ghouls have learned to adapt."',
            '[GHOUL] "Not all Ghouls are hostile. Some of us just want to live in peace."',
            '[GHOUL] "If you see a Ghoul in trouble, lend a hand. We remember kindness."'
        ];
        console.log('');
        for (var i = 0; i < dialogues.length; i++) {
            console.log(dialogues[i]);
        }
        this.pressEnterToContinue();
    };
    Game.prototype.exploreOutskirts = function () {
        console.log('[ACTION] You explore the outskirts of the settlement.');
        this.searchSupplies();
    };
    Game.prototype.checkInventory = function () {
        console.log('[INVENTORY] You check your inventory:');
        for (var i = 0; i < this.player.inventory.length; i++) {
            console.log("- ".concat(this.player.inventory[i]));
        }
        this.pressEnterToContinue();
    };
    Game.prototype.rest = function () {
        var healAmount = 30;
        var newHealth = this.player.health + healAmount;
        if (newHealth > 100) {
            this.player.health = 100;
        }
        else {
            this.player.health = newHealth;
        }
        console.log("[REST] You rest and recover ".concat(healAmount, " health. Current HP: ").concat(this.player.health));
        this.pressEnterToContinue();
    };
    Game.prototype.useStimpak = function () {
        var stimpakIndex = -1;
        for (var i = 0; i < this.player.inventory.length; i++) {
            if (this.player.inventory[i] === 'Stimpak') {
                stimpakIndex = i;
                break;
            }
        }
        if (stimpakIndex !== -1) {
            this.player.inventory.splice(stimpakIndex, 1);
            var healAmount = 40;
            var newHealth = this.player.health + healAmount;
            if (newHealth > 100) {
                this.player.health = 100;
            }
            else {
                this.player.health = newHealth;
            }
            console.log("[STIMPAK] You use a Stimpak and recover ".concat(healAmount, " health. Current HP: ").concat(this.player.health));
        }
        else {
            console.log('[STIMPAK] You do not have any Stimpaks in your inventory.');
        }
        this.pressEnterToContinue();
    };
    Game.prototype.flee = function () {
        var escapeChance = Math.random();
        if (escapeChance > 0.5) {
            console.log('[ESCAPE] You successfully fled from combat!');
            this.player.location = 'Wasteland';
        }
        else {
            console.log('[FAIL] You failed to flee! The enemy attacks you as you try to escape.');
            var enemyDamage = 10;
            this.player.health -= enemyDamage;
            console.log("[COMBAT] You take ".concat(enemyDamage, " damage while fleeing. Current HP: ").concat(this.player.health));
            if (this.player.health <= 0) {
                console.log("[GAME OVER] You were defeated while trying to flee...");
                this.gameOver();
            }
        }
        this.pressEnterToContinue();
    };
    Game.prototype.hasWaterPurifier = function () {
        for (var i = 0; i < this.player.inventory.length; i++) {
            if (this.player.inventory[i] === 'Water Purifier') {
                return true;
            }
        }
        return false;
    };
    Game.prototype.victory = function () {
        console.log("\n VICTORY! ".concat(this.player.name, " recovered the Water Purifier! \n"));
        this.isRunning = false;
        this.pressEnterToContinue();
    };
    Game.prototype.gameOver = function () {
        console.log('\n===============================');
        console.log('         GAME OVER             ');
        console.log('===============================\n');
        this.isRunning = false;
    };
    Game.prototype.pressEnterToContinue = function () {
        promptSync('Press Enter to continue...');
        console.clear();
    };
    return Game;
}());
function main() {
    console.clear();
    var playerName = promptSync('[OVERSEER] "What is your name Vault Dweller?" ') || 'Vault Dweller';
    var game = new Game(playerName);
    game.start();
}
main();
