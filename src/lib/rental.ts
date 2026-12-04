import type { components } from '../api/schema'

export type RentalType = components['schemas']['RentalType']

export type Price = {
  days: number
  rentalSubtotal: number
  driverSubtotal: number
  total: number
}

export function priceOf(days: number, dailyRate: number, driverDailyFee: number, rentalType: RentalType, withDriverDailyRate?: number): Price {
  if (rentalType === 'with_driver' && withDriverDailyRate !== undefined) {
    if (withDriverDailyRate >= dailyRate) {
      const rentalSubtotal = days * dailyRate
      const driverSubtotal = days * (withDriverDailyRate - dailyRate)
      return { days, rentalSubtotal, driverSubtotal, total: rentalSubtotal + driverSubtotal }
    }
    const rentalSubtotal = days * withDriverDailyRate
    return { days, rentalSubtotal, driverSubtotal: 0, total: rentalSubtotal }
  }
  const rentalSubtotal = days * dailyRate
  const driverSubtotal = rentalType === 'with_driver' ? days * driverDailyFee : 0
  return { days, rentalSubtotal, driverSubtotal, total: rentalSubtotal + driverSubtotal }
}

export function withDriverRate(car: { daily_rate: number; driver_daily_fee: number; with_driver_daily_rate?: number }): number {
  return car.with_driver_daily_rate ?? car.daily_rate + car.driver_daily_fee
}

export const rentalTypeLabel: Record<RentalType, string> = {
  self_drive: 'Self-drive',
  with_driver: 'With a driver',
}
