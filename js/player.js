import { Component, Property, TextComponent } from '@wonderlandengine/api';
import { AudioSource } from '@wonderlandengine/spatial-audio';

export class Player extends Component {
    static TypeName = 'player';

    static Properties = {
        scoreText: Property.object(),
        timerText: Property.object(),
        lastScoreText: Property.object(),
        
        gameManager: Property.object(),
    };

    start() {
        this.isGameOver = false;
        this.timerTimeout = null;

        /* Score & Timer Text Setup */
        this.score = 0;
        const scoreTextComp = this.scoreText.getComponent(TextComponent);
        if (scoreTextComp) scoreTextComp.text = this.score.toString();

        this.timer = 60;         const timerTextComp = this.timerText.getComponent(TextComponent);
        if (timerTextComp) timerTextComp.text = this.timer.toString();

        if(this.lastScoreText) {
             const lastScoreComp = this.lastScoreText.getComponent(TextComponent);
             if(lastScoreComp) lastScoreComp.text = "";
        }

    }

    startTimer() {
        this.isGameOver = false;
        this.score = 0;
        this.timer = 60; 
        this.updateUI();
        if(this.timerTimeout) clearTimeout(this.timerTimeout);
        this.timerCountDown();
    }

    stopTimer() {
        if (this.timerTimeout) {
            clearTimeout(this.timerTimeout);
            this.timerTimeout = null;
        }
    }

    timerCountDown() {
        if (this.isGameOver) return;

        if (this.timer <= 0) {
            /* Time is up! */          
            this.gameOver();
        } else {
            this.timer--;
            const timerTextComp = this.timerText.getComponent(TextComponent);
            if (timerTextComp) timerTextComp.text = this.timer.toString();

            this.timerTimeout = setTimeout(() => {
                this.timerCountDown();
            }, 1000);
        }
    }

    gameOver() {
        this.isGameOver = true;
        console.log("GAME OVER! Final Score:", this.score);

        if(this.lastScoreText) {
            const lastScoreComp = this.lastScoreText.getComponent(TextComponent);
            if(lastScoreComp) lastScoreComp.text = "Last Score: " + this.score;
        }

        this.score = 0;
        this.timer = 60; 
        this.updateUI();

        if(this.gameManager) {
            const manager = this.gameManager.getComponent('game-manager');
            if(manager) manager.gameEnded(); 
        }
    }

    updateUI() {
        const scoreTextComp = this.scoreText.getComponent(TextComponent);
        if (scoreTextComp) scoreTextComp.text = this.score.toString();

        const timerTextComp = this.timerText.getComponent(TextComponent);
        if (timerTextComp) timerTextComp.text = this.timer.toString();
    }

    increaseScore() {
        if(this.isGameOver) return;
        this.score++;
        const scoreTextComp = this.scoreText.getComponent(TextComponent);
        if (scoreTextComp) scoreTextComp.text = this.score.toString();
    }
}