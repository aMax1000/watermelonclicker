import {
  ACHIEVEMENTS,
  MINIGAME_SURVIVAL_GOAL_SEC,
  YELLOW_SKIN_COIN_GOAL,
  getAchievementById,
} from './achievements';
import { MINIGAMES, getMinigameById } from './minigames';
import { DEFAULT_SKIN_ID, getSkinById, registerSkin } from './skins';
import type {
  AchievementToastItem,
  ActiveBonus,
  FloatingPopup,
  MinigameConfig,
  MinigameId,
  PendingMinigameSpawn,
  UpgradeConfig,
  WatermelonSkin,
} from './types';
import { UPGRADES, getUpgradeCost, isUpgradeUnlocked } from './upgrades';

const STORAGE_KEY = 'watermelon-clicker-save-v2';
const BASE_BONUS_DURATION_SEC = 15;
const BASE_UNIQUENESS_STEP = 0.2;
const SPAWN_TOAST_DURATION_SEC = 18;

interface SavedState {
  coins: number;
  levels: Record<string, number>;
  skinId: string;
  minigameEnabled?: Partial<Record<MinigameId, boolean>>;
  uniquenessBonuses?: Partial<Record<MinigameId, number>>;
  unlockedAchievements?: string[];
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function nextRollDelaySec(): number {
  // ~40 seconds (20-60s range)
  return 20 + Math.random() * 40;
}

function createInitialLevels(): Record<string, number> {
  const initial: Record<string, number> = {};
  for (const upgrade of UPGRADES) {
    initial[upgrade.id] = 0;
  }
  return initial;
}

function createInitialMinigameEnabled(): Record<MinigameId, boolean> {
  return {
    catch: true,
    rhythm: true,
  };
}

function createInitialUniqueness(): Record<MinigameId, number> {
  return {
    catch: 1.0,
    rhythm: 1.0,
  };
}

function loadSavedState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('watermelon-clicker-save-v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const levels = createInitialLevels();

    if (parsed.levels && typeof parsed.levels === 'object') {
      for (const upgrade of UPGRADES) {
        const savedLevel = parsed.levels[upgrade.id];
        if (typeof savedLevel === 'number' && Number.isFinite(savedLevel)) {
          levels[upgrade.id] = Math.max(0, Math.min(upgrade.maxLevel, Math.floor(savedLevel)));
        }
      }
    }

    return {
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : 0,
      levels,
      skinId: typeof parsed.skinId === 'string' ? parsed.skinId : DEFAULT_SKIN_ID,
      minigameEnabled: parsed.minigameEnabled,
      uniquenessBonuses: parsed.uniquenessBonuses,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string')
        : undefined,
    };
  } catch {
    return null;
  }
}

class WatermelonGame {
  coins = $state(0);
  levels = $state<Record<string, number>>(createInitialLevels());
  currentSkin = $state<WatermelonSkin>(getSkinById(DEFAULT_SKIN_ID));
  popups = $state<FloatingPopup[]>([]);

  minigameEnabled = $state<Record<MinigameId, boolean>>(createInitialMinigameEnabled());
  uniquenessBonuses = $state<Record<MinigameId, number>>(createInitialUniqueness());
  activeBonuses = $state<ActiveBonus[]>([]);
  pendingSpawn = $state<PendingMinigameSpawn | null>(null);
  activeMinigame = $state<MinigameId | null>(null);
  unlockedAchievements = $state<string[]>(['classic']);
  achievementToasts = $state<AchievementToastItem[]>([]);

  private nextPopupId = 1;
  private nextBonusId = 1;
  private nextToastId = 1;
  private autoClickAccumulator = 0;
  private rollCountdownSec = nextRollDelaySec();

  displayedCoins = $derived(Math.floor(this.coins + 1e-9));

  visibleUpgrades = $derived(
    UPGRADES.filter((upgrade) => isUpgradeUnlocked(upgrade, this.levels)),
  );

  coinsPerClick = $derived.by(() => {
    let bonus = 0;
    for (const upgrade of UPGRADES) {
      if (upgrade.effectType === 'clickBonus') {
        bonus += (this.levels[upgrade.id] ?? 0) * upgrade.effectValue;
      }
    }
    return 1 + bonus;
  });

  autoClicksPerSecond = $derived.by(() => {
    let rate = 0;
    for (const upgrade of UPGRADES) {
      if (upgrade.effectType === 'autoClickPerSec') {
        rate += (this.levels[upgrade.id] ?? 0) * upgrade.effectValue;
      }
    }
    return rate;
  });

  bonusDurationSec = $derived.by(() => {
    let extra = 0;
    for (const upgrade of UPGRADES) {
      if (upgrade.effectType === 'bonusDuration') {
        extra += (this.levels[upgrade.id] ?? 0) * upgrade.effectValue;
      }
    }
    return BASE_BONUS_DURATION_SEC + extra;
  });

  uniquenessStep = $derived.by(() => {
    let extra = 0;
    for (const upgrade of UPGRADES) {
      if (upgrade.effectType === 'uniquenessBonus') {
        extra += (this.levels[upgrade.id] ?? 0) * upgrade.effectValue;
      }
    }
    return round2(BASE_UNIQUENESS_STEP + extra);
  });

  totalBonusMultiplier = $derived.by(() => {
    let product = 1;
    for (const bonus of this.activeBonuses) {
      product *= bonus.multiplier;
    }
    return round2(product);
  });

  unlockedMinigames = $derived<MinigameConfig[]>(
    MINIGAMES.filter((gameCfg) => (this.levels[gameCfg.unlockUpgradeId] ?? 0) >= 1),
  );

  hasBothMinigames = $derived(this.unlockedMinigames.length >= 2);

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = loadSavedState();
      if (saved) {
        this.coins = saved.coins;
        this.levels = saved.levels;
        this.currentSkin = getSkinById(saved.skinId);

        if (saved.minigameEnabled) {
          for (const cfg of MINIGAMES) {
            if (typeof saved.minigameEnabled[cfg.id] === 'boolean') {
              this.minigameEnabled[cfg.id] = saved.minigameEnabled[cfg.id]!;
            }
          }
        }
        if (saved.uniquenessBonuses) {
          for (const cfg of MINIGAMES) {
            const val = saved.uniquenessBonuses[cfg.id];
            if (typeof val === 'number' && Number.isFinite(val) && val >= 1) {
              this.uniquenessBonuses[cfg.id] = round2(val);
            }
          }
        }
        if (saved.unlockedAchievements) {
          const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
          const merged = new Set<string>(['classic']);
          for (const id of saved.unlockedAchievements) {
            if (validIds.has(id)) merged.add(id);
          }
          this.unlockedAchievements = [...merged];
        }
        if (this.displayedCoins >= YELLOW_SKIN_COIN_GOAL && !this.hasAchievement('yellow')) {
          this.unlockedAchievements = [...this.unlockedAchievements, 'yellow'];
        }
      }
    }
  }

  private persist(): void {
    try {
      const payload: SavedState = {
        coins: this.coins,
        levels: this.levels,
        skinId: this.currentSkin.id,
        minigameEnabled: this.minigameEnabled,
        uniquenessBonuses: this.uniquenessBonuses,
        unlockedAchievements: this.unlockedAchievements,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }

  /** Performs a manual click on the watermelon, awarding coins and spawning feedback. */
  clickWatermelon(): void {
    const earned = round2(this.coinsPerClick * this.totalBonusMultiplier);
    this.coins += earned;
    this.spawnPopup(earned);
    this.checkCoinAchievements();
    this.persist();
  }

  /** Performs an automatic click triggered by the autoclicker upgrade. */
  performAutoClick(): void {
    const earned = round2(this.coinsPerClick * this.totalBonusMultiplier);
    this.coins += earned;
    this.spawnPopup(earned);
    this.checkCoinAchievements();
    this.persist();
  }

  /** Advances autoclicker, temporary bonuses (paused in minigames), and minigame roll timers. */
  tick(elapsedSec: number): void {
    // 1. Autoclicker always runs, even during minigames.
    const rate = this.autoClicksPerSecond;
    if (rate > 0) {
      this.autoClickAccumulator += elapsedSec * rate;
      const wholeClicks = Math.floor(this.autoClickAccumulator);
      if (wholeClicks > 0) {
        this.autoClickAccumulator -= wholeClicks;
        for (let i = 0; i < wholeClicks; i++) {
          this.performAutoClick();
        }
      }
    } else {
      this.autoClickAccumulator = 0;
    }

    // 2. Temporary bonuses only count down outside of minigames.
    if (this.activeMinigame === null && this.activeBonuses.length > 0) {
      const updated: ActiveBonus[] = [];
      for (const bonus of this.activeBonuses) {
        const nextRemaining = bonus.remainingSec - elapsedSec;
        if (nextRemaining > 0) {
          updated.push({ ...bonus, remainingSec: nextRemaining });
        }
      }
      this.activeBonuses = updated;
    }

    // 3. Minigame spawn toast countdown & periodic ~60s roll.
    if (this.pendingSpawn !== null) {
      const nextRemaining = this.pendingSpawn.remainingSec - elapsedSec;
      if (nextRemaining <= 0) {
        this.pendingSpawn = null;
      } else {
        this.pendingSpawn = { ...this.pendingSpawn, remainingSec: nextRemaining };
      }
    }

    if (
      this.unlockedMinigames.length > 0 &&
      this.activeMinigame === null &&
      this.pendingSpawn === null
    ) {
      this.rollCountdownSec -= elapsedSec;
      if (this.rollCountdownSec <= 0) {
        this.rollMinigameEvent();
        this.rollCountdownSec = nextRollDelaySec();
      }
    }
  }

  /** Executes a minigame spawn roll and updates uniqueness bonuses for skipped games. */
  rollMinigameEvent(forcedId?: MinigameId): void {
    const unlocked = this.unlockedMinigames;
    if (unlocked.length === 0) return;

    const enabled = unlocked.filter((cfg) => this.minigameEnabled[cfg.id]);
    let chosen: MinigameConfig | null = null;

    if (forcedId) {
      chosen = unlocked.find((cfg) => cfg.id === forcedId) ?? null;
    } else if (enabled.length > 0) {
      chosen = enabled[Math.floor(Math.random() * enabled.length)];
    }

    // Once both minigames are unlocked, every game that was NOT rolled gains uniqueness bonus,
    // even if its spawn checkbox is disabled.
    if (unlocked.length >= 2) {
      const nextUniqueness = { ...this.uniquenessBonuses };
      for (const cfg of unlocked) {
        if (cfg.id !== chosen?.id) {
          nextUniqueness[cfg.id] = round2((nextUniqueness[cfg.id] ?? 1.0) + this.uniquenessStep);
        }
      }
      this.uniquenessBonuses = nextUniqueness;
      this.persist();
    }

    if (chosen) {
      this.showMinigameBanner(chosen.id);
    }
  }

  private showMinigameBanner(id: MinigameId): void {
    const cfg = getMinigameById(id);
    this.pendingSpawn = {
      minigameId: cfg.id,
      name: cfg.name,
      remainingSec: SPAWN_TOAST_DURATION_SEC,
      totalSec: SPAWN_TOAST_DURATION_SEC,
    };
  }

  openPendingMinigame(): void {
    if (!this.pendingSpawn) return;
    this.activeMinigame = this.pendingSpawn.minigameId;
    this.pendingSpawn = null;
  }

  openMinigame(id: MinigameId): void {
    this.activeMinigame = id;
    this.pendingSpawn = null;
  }

  /** Applies the minigame reward (including uniqueness bonus), resets uniqueness, and closes modal. */
  finishMinigame(minigameId: MinigameId, baseMultiplier: number): number {
    const uniqueness = this.hasBothMinigames ? (this.uniquenessBonuses[minigameId] ?? 1.0) : 1.0;
    const finalMultiplier = round2(baseMultiplier * uniqueness);

    this.uniquenessBonuses = {
      ...this.uniquenessBonuses,
      [minigameId]: 1.0,
    };

    if (finalMultiplier > 1.0) {
      const duration = this.bonusDurationSec;
      const cfg = getMinigameById(minigameId);
      this.activeBonuses = [
        ...this.activeBonuses,
        {
          id: this.nextBonusId++,
          minigameId,
          name: cfg.name,
          multiplier: finalMultiplier,
          remainingSec: duration,
          totalSec: duration,
        },
      ];
    }

    this.activeMinigame = null;
    this.persist();
    return finalMultiplier;
  }

  toggleMinigameEnabled(id: MinigameId): void {
    this.minigameEnabled = {
      ...this.minigameEnabled,
      [id]: !this.minigameEnabled[id],
    };
    this.persist();
  }

  private spawnPopup(amount: number): void {
    const id = this.nextPopupId++;
    const xOffset = (Math.random() - 0.5) * 60;
    const yOffset = (Math.random() - 0.5) * 24;
    this.popups = [...this.popups.slice(-14), { id, amount, xOffset, yOffset }];

    setTimeout(() => {
      this.popups = this.popups.filter((p) => p.id !== id);
    }, 650);
  }

  getLevel(upgradeId: string): number {
    return this.levels[upgradeId] ?? 0;
  }

  canBuy(upgrade: UpgradeConfig): boolean {
    const level = this.getLevel(upgrade.id);
    if (level >= upgrade.maxLevel) return false;
    return this.displayedCoins >= getUpgradeCost(upgrade, level);
  }

  buyUpgrade(upgrade: UpgradeConfig): boolean {
    const level = this.getLevel(upgrade.id);
    if (level >= upgrade.maxLevel) return false;

    const cost = getUpgradeCost(upgrade, level);
    if (this.displayedCoins < cost) return false;

    this.coins = Math.max(0, this.coins - cost);
    this.levels = {
      ...this.levels,
      [upgrade.id]: level + 1,
    };

    if (upgrade.effectType === 'unlockMinigame' && upgrade.unlocksMinigameId) {
      this.showMinigameBanner(upgrade.unlocksMinigameId);
      this.rollCountdownSec = nextRollDelaySec();
    }

    this.persist();
    return true;
  }

  /** Programmatically switches the watermelon skin by registered skin ID. */
  setSkin(skinId: string): void {
    this.currentSkin = getSkinById(skinId);
    this.persist();
  }

  /** Programmatically sets an arbitrary image source as the active watermelon skin. */
  setSkinImage(src: string, options?: { id?: string; name?: string; circular?: boolean }): void {
    const customSkin: WatermelonSkin = {
      id: options?.id ?? 'custom',
      name: options?.name ?? 'Custom Skin',
      src,
      circular: options?.circular ?? false,
    };
    registerSkin(customSkin);
    this.currentSkin = customSkin;
    this.persist();
  }

  /** Checks coin-threshold achievements (e.g., Yellow Watermelon at 50,000 coins). */
  private checkCoinAchievements(): void {
    if (this.displayedCoins >= YELLOW_SKIN_COIN_GOAL) {
      this.unlockAchievement('yellow');
    }
  }

  /** Unlocks minigame survival achievements once elapsed survival reaches 30 seconds. */
  recordMinigameSurvival(minigameId: MinigameId, elapsedSec: number): void {
    if (elapsedSec < MINIGAME_SURVIVAL_GOAL_SEC) return;
    if (minigameId === 'catch') {
      this.unlockAchievement('grass');
    } else if (minigameId === 'rhythm') {
      this.unlockAchievement('music');
    }
  }

  hasAchievement(achievementId: string): boolean {
    return this.unlockedAchievements.includes(achievementId);
  }

  unlockAchievement(achievementId: string): void {
    if (this.hasAchievement(achievementId)) return;
    const cfg = getAchievementById(achievementId);
    if (!cfg) return;

    this.unlockedAchievements = [...this.unlockedAchievements, achievementId];
    this.persist();

    const id = this.nextToastId++;
    const skin = getSkinById(cfg.skinId);
    this.achievementToasts = [...this.achievementToasts, { id, achievement: cfg, skin }];

    window.setTimeout(() => {
      this.achievementToasts = this.achievementToasts.filter((t) => t.id !== id);
    }, 3000);
  }

  selectAchievementSkin(achievementId: string): void {
    if (!this.hasAchievement(achievementId)) return;
    const cfg = getAchievementById(achievementId);
    if (!cfg) return;
    this.setSkin(cfg.skinId);
  }

  resetProgress(): void {
    this.coins = 0;
    this.levels = createInitialLevels();
    this.minigameEnabled = createInitialMinigameEnabled();
    this.uniquenessBonuses = createInitialUniqueness();
    this.activeBonuses = [];
    this.pendingSpawn = null;
    this.activeMinigame = null;
    this.popups = [];
    this.unlockedAchievements = ['classic'];
    this.achievementToasts = [];
    this.currentSkin = getSkinById(DEFAULT_SKIN_ID);
    this.rollCountdownSec = nextRollDelaySec();
    this.persist();
  }
}

export const game = new WatermelonGame();
