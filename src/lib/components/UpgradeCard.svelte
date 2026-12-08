<script lang="ts">
  import coinIcon from '../../assets/coin.png';
  import woodTexture from '../../assets/wood.jpg';
  import type { UpgradeConfig } from '../types';
  import { getFollowingUpgradeCost, getUpgradeCost } from '../upgrades';

  interface Props {
    upgrade: UpgradeConfig;
    level: number;
    coins: number;
    onBuy: (upgrade: UpgradeConfig) => void;
  }

  let { upgrade, level, coins, onBuy }: Props = $props();

  let isMaxed = $derived(level >= upgrade.maxLevel);
  let currentCost = $derived(isMaxed ? null : getUpgradeCost(upgrade, level));
  let followingCost = $derived(getFollowingUpgradeCost(upgrade, level));
  let canAfford = $derived(currentCost !== null && coins >= currentCost);
</script>

<button
  type="button"
  class="upgrade-card"
  class:affordable={canAfford}
  class:maxed={isMaxed}
  style:background-image={`url(${woodTexture})`}
  disabled={!canAfford}
  onclick={() => onBuy(upgrade)}
>
  <div class="card-row card-top">
    <span class="card-title">{upgrade.name}</span>

    {#if upgrade.description}
      <span class="card-description">{upgrade.description}</span>
    {/if}
  </div>

  <div class="card-row card-bottom">
    <div class="price-block">
      {#if followingCost !== null}
        <span class="next-price">Next: {followingCost.toLocaleString('en-US')}</span>
      {/if}

      <div class="current-price-row">
        {#if currentCost !== null}
          <img class="coin-icon" src={coinIcon} alt="Coin" />
          <span class="current-price" class:unaffordable={!canAfford}>
            {currentCost.toLocaleString('en-US')}
          </span>
        {:else}
          <img class="coin-icon" src={coinIcon} alt="Coin" />
          <span class="current-price max-label">MAX</span>
        {/if}
      </div>
    </div>

    <span class="count-badge">{level}/{upgrade.maxLevel}</span>
  </div>
</button>

<style>
  .upgrade-card {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
    width: 100%;
    min-height: 112px;
    padding: 10px 12px;
    border: 2px solid rgba(0, 0, 0, 0.55);
    border-radius: 4px;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    color: #ffffff;
    text-align: left;
    cursor: not-allowed;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 10px rgba(0, 0, 0, 0.4);
    transition:
      transform 0.08s ease,
      filter 0.15s ease,
      border-color 0.15s ease;
    filter: brightness(0.84);
  }

  .upgrade-card.affordable {
    cursor: pointer;
    filter: brightness(1);
    border-color: rgba(255, 215, 100, 0.65);
  }

  .upgrade-card.affordable:hover {
    filter: brightness(1.08);
    border-color: rgba(255, 226, 130, 0.95);
  }

  .upgrade-card.affordable:active {
    transform: scale(0.985);
  }

  .upgrade-card.maxed {
    opacity: 0.56;
    filter: saturate(0.35) brightness(0.76);
    border-color: rgba(255, 255, 255, 0.22);
  }

  .card-row {
    display: flex;
    justify-content: space-between;
    width: 100%;
    gap: 8px;
  }

  .card-top {
    align-items: flex-start;
  }

  .card-bottom {
    align-items: flex-end;
  }

  .card-title {
    display: inline-block;
    font-size: 21px;
    font-weight: 600;
    line-height: 1.15;
    color: #ffffff;
    padding: 3px;
    background-color: rgba(0, 0, 0, 0.36);
    border-radius: 0;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7);
  }

  .card-description {
    font-size: 12px;
    line-height: 1.25;
    color: #c8c8c8;
    text-align: right;
    max-width: 45%;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95);
  }

  .price-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .next-price {
    padding-left: 16px;
    font-size: 12px;
    line-height: 1.15;
    color: #b8b8b8;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
  }

  .current-price-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .coin-icon {
    width: 16px;
    height: 16px;
    object-fit: contain;
    flex-shrink: 0;
    display: block;
  }

  .current-price {
    font-size: 16px;
    font-weight: 700;
    line-height: 1;
    color: #ffe382;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
  }

  .current-price.unaffordable {
    color: #ffb3b3;
  }

  .current-price.max-label {
    color: #a9f0b2;
  }

  .count-badge {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.15;
    color: #f3f3f3;
    padding: 2px 6px;
    background-color: rgba(255, 255, 255, 0.16);
    border-radius: 2px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65);
  }
</style>
