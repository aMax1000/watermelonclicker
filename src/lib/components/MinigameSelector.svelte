<script lang="ts">
  import type { MinigameConfig, MinigameId } from '../types';

  interface Props {
    minigames: MinigameConfig[];
    enabledMap: Record<MinigameId, boolean>;
    uniquenessMap: Record<MinigameId, number>;
    onToggle: (id: MinigameId) => void;
  }

  let { minigames, enabledMap, uniquenessMap, onToggle }: Props = $props();

  let collapsed = $state(false);
</script>

<section class="selector-panel" class:collapsed aria-label="Minigames selector">
  <button
    type="button"
    class="selector-header"
    aria-expanded={!collapsed}
    onclick={() => (collapsed = !collapsed)}
  >
    <span class="header-title">Minigames</span>
    <span class="header-chevron">{collapsed ? '▲' : '▼'}</span>
  </button>

  {#if !collapsed}
    <div class="selector-list">
      {#each minigames as item (item.id)}
        <label class="selector-row">
          <input
            type="checkbox"
            checked={enabledMap[item.id] ?? true}
            onchange={() => onToggle(item.id)}
          />
          <span class="game-name" title={item.name}>{item.name}</span>
          <span class="uniqueness-val">
            {(uniquenessMap[item.id] ?? 1.0).toFixed(1)}x
          </span>
        </label>
      {/each}
    </div>
  {/if}
</section>

<style>
  .selector-panel {
    position: fixed;
    left: 50vw;
    bottom: 16px;
    transform: translateX(-50%);
    width: 290px;
    max-width: calc(100vw * 2 / 3 - 24px);
    background: rgba(14, 14, 18, 0.84);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 6px;
    backdrop-filter: blur(5px);
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.55);
    overflow: hidden;
    z-index: 9;
  }

  .selector-header {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    border: none;
    background: rgba(255, 255, 255, 0.06);
    color: #f3f3f3;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }

  .selector-header:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .header-chevron {
    font-size: 11px;
    color: #c5c5c5;
  }

  /* Fits ~2.3 items (34px row + 4px gap = 38px/item; 2.3 * 38 = ~88px) and scrolls. */
  .selector-list {
    height: 88px;
    overflow-y: auto;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .selector-list::-webkit-scrollbar {
    width: 5px;
  }

  .selector-list::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.25);
  }

  .selector-list::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.25);
    border-radius: 3px;
  }

  .selector-row {
    height: 34px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 8px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
    cursor: pointer;
  }

  .selector-row:hover {
    background: rgba(255, 255, 255, 0.09);
  }

  .selector-row input[type='checkbox'] {
    width: 15px;
    height: 15px;
    accent-color: #8be36b;
    cursor: pointer;
    flex-shrink: 0;
  }

  .game-name {
    flex: 1;
    min-width: 0;
    font-size: 13px;
    color: #f0f0f0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .uniqueness-val {
    font-size: 13px;
    font-weight: 700;
    color: #ffe382;
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    .selector-panel {
      left: calc(100vw * 2 / 3);
    }
  }
</style>
