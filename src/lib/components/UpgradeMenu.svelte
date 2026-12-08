<script lang="ts">
  import type { UpgradeConfig } from '../types';
  import UpgradeCard from './UpgradeCard.svelte';

  interface Props {
    upgrades: UpgradeConfig[];
    levels: Record<string, number>;
    coins: number;
    onBuy: (upgrade: UpgradeConfig) => void;
  }

  let { upgrades, levels, coins, onBuy }: Props = $props();
</script>

<aside class="upgrade-menu" aria-label="Upgrades">
  <header class="menu-header">
    <h2>Upgrades</h2>
  </header>

  <div class="cards-list">
    {#each upgrades as upgrade (upgrade.id)}
      <UpgradeCard
        {upgrade}
        level={levels[upgrade.id] ?? 0}
        {coins}
        {onBuy}
      />
    {/each}
  </div>
</aside>

<style>
  .upgrade-menu {
    position: fixed;
    top: 0;
    left: 0;
    width: calc(100vw / 3);
    height: 100vh;
    display: flex;
    flex-direction: column;
    padding: 18px 16px;
    background: rgba(12, 12, 14, 0.58);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(4px);
    z-index: 10;
  }

  .menu-header {
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  }

  .menu-header h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: #f5f5f5;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.7);
  }

  .cards-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow-y: auto;
    padding-right: 4px;
  }

  .cards-list::-webkit-scrollbar {
    width: 6px;
  }

  .cards-list::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.25);
  }

  .cards-list::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.25);
    border-radius: 3px;
  }
</style>
