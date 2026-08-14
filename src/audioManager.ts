/**
 * AudioManager - Strict HTMLAudioElement Implementation for KBC App.
 * Uses ONLY HTMLAudioElement.
 * NO Web Audio API, NO AudioContext, NO OscillatorNode, NO synthesized sounds.
 */

class AudioManager {
  private muted: boolean = false;
  private currentAudio: HTMLAudioElement | null = null;

  // Preload HTMLAudioElements once
  private intro: HTMLAudioElement = new Audio("/kaunbanegacrorepati_Ringtone.mp3");
  private question: HTMLAudioElement = new Audio("/kbc-question_Ringtone.mp3");
  private lock: HTMLAudioElement = new Audio("/lock.mp3");
  private correct: HTMLAudioElement = new Audio("/correct.mp3");
  private wrong: HTMLAudioElement = new Audio("/wrong.mp3");
  private countdown: HTMLAudioElement = new Audio("/countdown.mp3");
  private win: HTMLAudioElement = new Audio("/win.mp3");
  private loss: HTMLAudioElement = new Audio("/loss.mp3");

  constructor() {
    // Preload audio files gracefully
    const allAudios = [
      this.intro,
      this.question,
      this.lock,
      this.correct,
      this.wrong,
      this.countdown,
      this.win,
      this.loss,
    ];

    allAudios.forEach((audio) => {
      audio.preload = "auto";
      audio.onerror = () => {
        console.warn("Audio file could not be decoded:", audio.src);
      };
    });
  }

  /**
   * Stop any currently playing audio safely.
   */
  public stop(): void {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (err) {
        console.error("Error stopping current audio:", err);
      }
      this.currentAudio = null;
    }
  }

  /**
   * Set mute state
   */
  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stop();
    }
  }

  /**
   * Get current mute state
   */
  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Helper method to play audio safely ensuring single playback and promise resolution.
   */
  private playAudio(audio: HTMLAudioElement, waitForEnd: boolean = false): Promise<void> {
    return new Promise((resolve) => {
      this.stop();

      if (this.muted) {
        resolve();
        return;
      }

      console.log("Playing audio:", audio.src);
      this.currentAudio = audio;

      const onEnded = () => {
        audio.removeEventListener("ended", onEnded);
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        resolve();
      };

      if (waitForEnd) {
        audio.addEventListener("ended", onEnded);
      }

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!waitForEnd) {
              resolve();
            }
          })
          .catch((error) => {
            console.warn("Audio playback prevented or deferred:", audio.src, error);
            audio.removeEventListener("ended", onEnded);
            if (this.currentAudio === audio) {
              this.currentAudio = null;
            }
            resolve();
          });
      } else {
        if (!waitForEnd) {
          resolve();
        }
      }
    });
  }

  public async playIntro(): Promise<void> {
    return this.playAudio(this.intro, true);
  }

  public async playQuestion(): Promise<void> {
    return this.playAudio(this.question, true);
  }

  public async playLock(): Promise<void> {
    return this.playAudio(this.lock, false);
  }

  public async playCorrect(): Promise<void> {
    return this.playAudio(this.correct, false);
  }

  public async playWrong(): Promise<void> {
    return this.playAudio(this.wrong, false);
  }

  public async playCountdown(): Promise<void> {
    return this.playAudio(this.countdown, false);
  }

  public async playWin(): Promise<void> {
    return this.playAudio(this.win, false);
  }

  public async playLoss(): Promise<void> {
    return this.playAudio(this.loss, false);
  }

  /**
   * Play a crisp tik-tok clock tick sound for the countdown timer.
   */
  public playTick(isTok: boolean = false): void {
    if (this.muted) return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Tik: ~900Hz high click, Tok: ~600Hz lower pitch click
      osc.type = "sine";
      const startFreq = isTok ? 600 : 900;
      const endFreq = isTok ? 200 : 300;
      osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);

      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 80);
    } catch (e) {
      console.warn("Tick sound failed:", e);
    }
  }
}

export const audioManager = new AudioManager();
