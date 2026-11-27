import { defineStore } from 'pinia'
import { ref } from 'vue'
import { HOLDINGS, MARKET } from '@/data/mock'
import type { Holding, MarketAsset } from '@/data/types'

let seq = 0

export const useInvestStore = defineStore(
  'fin-invest',
  () => {
    const holdings = ref<Holding[]>([...HOLDINGS])
    const market = ref<MarketAsset[]>([...MARKET])

    /** Buy `amountBrl` worth of a market asset (creates/updates a holding). */
    function buy(marketId: string, amountBrl: number): boolean {
      const asset = market.value.find((m) => m.id === marketId)
      if (!asset || amountBrl <= 0) return false
      const qty = amountBrl / asset.price
      const existing = holdings.value.find((h) => h.symbol === asset.symbol)
      if (existing) {
        const totalCost = existing.quantity * existing.avgPrice + amountBrl
        const totalQty = existing.quantity + qty
        holdings.value = holdings.value.map((h) =>
          h.id === existing.id
            ? { ...h, quantity: totalQty, avgPrice: totalCost / totalQty, price: asset.price }
            : h
        )
      } else {
        holdings.value = [
          ...holdings.value,
          {
            id: `h-${asset.symbol.toLowerCase()}-${++seq}`,
            symbol: asset.symbol,
            name: asset.name,
            assetClass: 'crypto',
            quantity: qty,
            avgPrice: asset.price,
            price: asset.price,
            change24h: asset.change24h,
          },
        ]
      }
      return true
    }

    /** Sell `quantity` units of a holding. */
    function sell(holdingId: string, quantity: number): boolean {
      const h = holdings.value.find((x) => x.id === holdingId)
      if (!h || quantity <= 0 || quantity > h.quantity) return false
      const remaining = h.quantity - quantity
      if (remaining <= 0.0000001) {
        holdings.value = holdings.value.filter((x) => x.id !== holdingId)
      } else {
        holdings.value = holdings.value.map((x) => (x.id === holdingId ? { ...x, quantity: remaining } : x))
      }
      return true
    }

    function reset() {
      holdings.value = [...HOLDINGS]
      market.value = [...MARKET]
    }

    return { holdings, market, buy, sell, reset }
  },
  {
    persist: {
      key: 'fin-invest',
      pick: ['holdings'],
    },
  }
)
