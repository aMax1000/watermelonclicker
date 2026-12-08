<script lang="ts">
  import type { ActiveBonus } from '../types';

  interface Props {
    bonuses: ActiveBonus[];
    totalMultiplier: number;
    paused: boolean;
  }

  let { bonuses, totalMultiplier, paused }: Props = $props();
</script>

{#if bonuses.length > 0}
  <aside class="bonuses-hud" aria-label="Active bonuses">
    <div class="bonuses-total">
      Active Multiplier: <strong>{totalMultiplier.toFixed(2)}x</strong>
      {#if paused}
        <span class="paused-tag">PAUSED</span>
      {/if}
    </div>

    <div class="bonuses-list">
      {#each bonuses as bonus (bonus.id)}
        <div class="bonus-chip">
          <span class="bonus-name">{bonus.name}</span>
          <span class="bonus-mult">{bonus.multiplier.toFixed(2)}x</span>
          <span class="bonus-time">{bonus.remainingSec.toFixed(1)}s</span>
        </div>
      {/each}
    </div>
  </aside>
{/if}

<style>
  .bonuses-hud {
    position: fixed;
    top: 108px;
    left: 50vw;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    z-index: 8;
    pointer-events: none;
  }

  .bonuses-total {
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(24, 38, 22, 0.84);
    border: 1px solid rgba(139, 227, 107, 0.5);
    font-size: 13px;
    color: #e4f7dc;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .bonuses-total strong {
    color: #9bf27c;
  }

  .paused-tag {
    padding: 1px 6px;
    border-radius: 4px;
    background: rgba(255, 227, 130, 0.2);
    color: #ffe382;
    font-size: 10px;
    font-weight: 700;
  }

  .bonuses-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
  }

  .bonus-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: 4px;
    background: rgba(14, 16, 20, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-size: 12px;
  }

  .bonus-name {
    color: #d6d6d6;
  }

  .bonus-mult {
    color: #ffe382;
    font-weight: 700;
  }

  .bonus-time {
    color: #9bf27c;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 860px) {
    .bonuses-hud {
      left: calc(100vw * 2 / 3);
    }
  }
</style>
