import { Component, Property } from '@wonderlandengine/api';
import { CursorTarget } from '@wonderlandengine/components';
import { AudioSource } from '@wonderlandengine/spatial-audio';

export class GameManager extends Component {
    static TypeName = 'game-manager';

    static Properties = {
        /* Scripts */
        playerObject: Property.object(),
        
        /* Spawners (Stars) */
        spawner1: Property.object(),
        spawner2: Property.object(),
        spawner3: Property.object(),
        spawner4: Property.object(),

        /* UI Elements */
        startButtonObject: Property.object(),
        stopButtonObject: Property.object(),
        startTextObject: Property.object(),
        stopTextObject: Property.object(),

        /* Audio Object */
        backgroundMusicObject: Property.object(),
    };

    start() {
        // Get the AudioSource component reference once on start
        this.musicSource = this.backgroundMusicObject?.getComponent(AudioSource);

        /* Setup Start Button Click Listener */
        if(this.startButtonObject) {
            const startTarget = this.startButtonObject.getComponent(CursorTarget) || this.startButtonObject.addComponent(CursorTarget);
            startTarget.onDown.add(this.onStartGame.bind(this));
        }

        /* Setup Stop Button Click Listener */
        if(this.stopButtonObject) {
            const stopTarget = this.stopButtonObject.getComponent(CursorTarget) || this.stopButtonObject.addComponent(CursorTarget);
            stopTarget.onDown.add(this.onStopGame.bind(this));
        }

        /* Set Initial State (Show Start, Hide Stop) */
        this.setGameRunning(false);
    }

    onStartGame() {
        console.log("Game Started!");
        this.setGameRunning(true);

        // start music
        if(this.musicSource) this.musicSource.play();

        // start timer
        if(this.playerObject) {
            const playerComp = this.playerObject.getComponent('player');
            if(playerComp) playerComp.startTimer();
        }

        // start spawning from all 4 spawners
        this.setSpawnersActive(true);
    }

    onStopGame() {
        console.log("Game Stopped by User!");
        this.setGameRunning(false);

        /* 1. Stop Music (CHANGED FROM PAUSE TO STOP) */
        if(this.musicSource) this.musicSource.stop();

        /* 2. Stop Player Timer */
        if(this.playerObject) {
            const playerComp = this.playerObject.getComponent('player');
            if(playerComp) playerComp.stopTimer();
        }

        /* 3. Stop Spawners */
        this.setSpawnersActive(false);
    }

    // called by player when timer hits 0
    gameEnded() {
        console.log("Timer Finished - Resetting UI");
        this.setGameRunning(false);
        this.setSpawnersActive(false);
        
        // stops music
        if(this.musicSource) this.musicSource.stop();
    }
    
    setSpawnersActive(active) {
        const spawners = [this.spawner1, this.spawner2, this.spawner3, this.spawner4];
        spawners.forEach(spawnerObj => {
            if(spawnerObj) {
                const spawnerComp = spawnerObj.getComponent('vegetables-spawner');
                if(spawnerComp) {
                    if(active) spawnerComp.startSpawning();
                    else spawnerComp.stopSpawning();
                }
            }
        });
    }

    setGameRunning(isRunning) {
        // switch buttons
        if(this.startButtonObject) this.startButtonObject.active = !isRunning;
        if(this.stopButtonObject) this.stopButtonObject.active = isRunning;

        // switch text
        if(this.startTextObject) this.startTextObject.active = !isRunning;
        if(this.stopTextObject) this.stopTextObject.active = isRunning;
    }
}