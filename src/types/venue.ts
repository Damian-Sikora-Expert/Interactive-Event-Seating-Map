/**
 * Type definitions for venue and seating data
 * Following the schema provided in the task requirements
 */

export type SeatStatus = 'available' | 'reserved' | 'sold' | 'held'

export interface Seat {
  id: string
  col: number
  x: number
  y: number
  priceTier: number
  status: SeatStatus
}

export interface Row {
  index: number
  seats: Seat[]
}

export interface Transform {
  x: number
  y: number
  scale: number
}

export interface Section {
  id: string
  label: string
  transform: Transform
  rows: Row[]
}

export interface MapDimensions {
  width: number
  height: number
}

export interface Venue {
  venueId: string
  name: string
  map: MapDimensions
  sections: Section[]
}

export interface SeatWithContext extends Seat {
  sectionId: string
  sectionLabel: string
  rowIndex: number
}

