<script lang="ts">
  import { onMount } from 'svelte';
  import coinIcon from './assets/coin.png';
  import concreteTexture from './assets/concrete.jpg';
  import AchievementToast from './lib/components/AchievementToast.svelte';
  import AchievementsMenu from './lib/components/AchievementsMenu.svelte';
  import ActiveBonusesHud from './lib/components/ActiveBonusesHud.svelte';
  import MinigameBanner from './lib/components/MinigameBanner.svelte';
  import MinigameModal from './lib/components/MinigameModal.svelte';
  import MinigameSelector from './lib/components/MinigameSelector.svelte';
  import UpgradeMenu from './lib/components/UpgradeMenu.svelte';
  import Watermelon from './lib/components/Watermelon.svelte';
  import { ACHIEVEMENTS } from './lib/achievements';
  import { game } from './lib/game.svelte';
  import { MINIGAMES } from './lib/minigames';
  import { SKINS } from './lib/skins';
  import type { MinigameId } from './lib/types';

  let confirmingReset = $state(false);

  onMount(() => {
    let lastTime = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const elapsedSec = Math.min(0.25, (now - lastTime) / 1000);
      lastTime = now;

      game.tick(elapsedSec);
    }, 50);

    // Expose programmatic APIs for future in-program skin & minigame integrations.
    (window as Window & { watermelonClicker?: unknown }).watermelonClicker = {
      setSkin: (skinId: string) => game.setSkin(skinId),
      setSkinImage: (
        src: string,
        options?: { id?: string; name?: string; circular?: boolean },
      ) => game.setSkinImage(src, options),
      getSkins: () => SKINS,
      rollMinigame: (forcedId?: MinigameId) => game.rollMinigameEvent(forcedId),
    };

    return () => {
      window.clearInterval(intervalId);
    };
  });

  function handleReset(): void {
    if (!confirmingReset) {
      confirmingReset = true;
      window.setTimeout(() => {
        confirmingReset = false;
      }, 3000);
      return;
    }
    game.resetProgress();
    confirmingReset = false;
  }
</script>

<main class="game-viewport">
  <div
    class="concrete-backdrop"
    style:background-image={`url(${concreteTexture})`}
    aria-hidden="true"
  ></div>

  <UpgradeMenu
    upgrades={game.visibleUpgrades}
    levels={game.levels}
    coins={game.displayedCoins}
    onBuy={(upgrade) => game.buyUpgrade(upgrade)}
  />

  <section class="hud-bar" aria-label="Game stats">
    <div class="coin-counter">
      <img class="hud-coin-icon" src={coinIcon} alt="Coins" />
      <span class="coin-value">{game.displayedCoins.toLocaleString('en-US')}</span>
    </div>

    <div class="rate-stats">
      <span>+{game.coinsPerClick.toLocaleString('en-US')} / click</span>
      <span class="dot-sep" aria-hidden="true">•</span>
      <span>{game.autoClicksPerSecond.toLocaleString('en-US')} auto-clicks / s</span>
    </div>
  </section>

  <ActiveBonusesHud
    bonuses={game.activeBonuses}
    totalMultiplier={game.totalBonusMultiplier}
    paused={game.activeMinigame !== null}
  />

  <Watermelon
    skin={game.currentSkin}
    popups={game.popups}
    onClick={() => game.clickWatermelon()}
  />

  {#if game.hasBothMinigames}
    <MinigameSelector
      minigames={MINIGAMES}
      enabledMap={game.minigameEnabled}
      uniquenessMap={game.uniquenessBonuses}
      onToggle={(id) => game.toggleMinigameEnabled(id)}
    />
  {/if}

  {#if game.pendingSpawn}
    <MinigameBanner spawn={game.pendingSpawn} onOpen={() => game.openPendingMinigame()} />
  {/if}

  {#if game.activeMinigame}
    <MinigameModal
      minigameId={game.activeMinigame}
      uniquenessBonus={game.hasBothMinigames ? (game.uniquenessBonuses[game.activeMinigame] ?? 1.0) : 1.0}
      bonusDurationSec={game.bonusDurationSec}
      onSurviveProgress={(elapsed) => game.recordMinigameSurvival(game.activeMinigame!, elapsed)}
      onComplete={(baseMult) => game.finishMinigame(game.activeMinigame!, baseMult)}
    />
  {/if}

  <div class="top-right-controls">
    <AchievementsMenu
      achievements={ACHIEVEMENTS}
      unlockedIds={game.unlockedAchievements}
      activeSkinId={game.currentSkin.id}
      onSelect={(achievementId) => game.selectAchievementSkin(achievementId)}
    />

    <button type="button" class="reset-btn" onclick={handleReset}>
      {confirmingReset ? 'Confirm Reset?' : 'Reset Progress'}
    </button>
  </div>

  <AchievementToast toasts={game.achievementToasts} />
</main>

<style>
  .game-viewport {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
  }

  .concrete-backdrop {
    position: fixed;
    inset: 0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    filter: brightness(0.36) contrast(1.08);
    z-index: 0;
  }

  .hud-bar {
    position: fixed;
    top: 24px;
    left: 50vw;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 10px 18px;
    background: rgba(12, 12, 14, 0.62);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 6px;
    backdrop-filter: blur(4px);
    z-index: 8;
  }

  .coin-counter {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .hud-coin-icon {
    width: 26px;
    height: 26px;
    object-fit: contain;
  }

  .coin-value {
    font-size: 26px;
    font-weight: 700;
    line-height: 1;
    color: #ffe382;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  }

  .rate-stats {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #cfcfcf;
  }

  .dot-sep {
    color: #777777;
  }

  .top-right-controls {
    position: fixed;
    top: 18px;
    right: 18px;
    display: flex;
    align-items: center;
    gap: 10px;
    z-index: 25;
  }

  .reset-btn {
    padding: 8px 12px;
    font-size: 13px;
    color: #d4d4d4;
    background: rgba(15, 15, 18, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .reset-btn:hover {
    background: rgba(120, 32, 32, 0.72);
    color: #ffffff;
  }

  @media (max-width: 860px) {
    .hud-bar {
      left: calc(100vw * 2 / 3);
    }
  }
</style>
