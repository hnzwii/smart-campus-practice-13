import type { Booking } from '@/utils/availability';
import type { Room } from '@/types/room';

export const ROOM_NAME = 'Study Room 101';
export const CURRENT_TIME = 540;

const ROOM_101_BOOKINGS: Booking[] = [
  { start: 600, end: 660, label: 'Existing Booking' },
];

export const EXISTING_BOOKINGS: Booking[] = ROOM_101_BOOKINGS;

export const ROOMS: Room[] = [
  {
    id: 'room-101',
    name: 'Study Room 101',
    capacity: 4,
    equipment: ['Whiteboard'],
    blocked: false,
    bookings: ROOM_101_BOOKINGS,
  },
  {
    id: 'room-102',
    name: 'Study Room 102',
    capacity: 8,
    equipment: ['Whiteboard', 'Projector'],
    blocked: false,
    bookings: [{ start: 660, end: 720, label: 'Existing Booking' }],
  },
  {
    id: 'room-103',
    name: 'Computer Lab 103',
    capacity: 20,
    equipment: ['Whiteboard', 'Projector', 'Computers'],
    blocked: true,
    bookings: [],
  },
  {
    id: 'room-104',
    name: 'Seminar Room 104',
    capacity: 12,
    equipment: ['Whiteboard', 'Projector'],
    blocked: false,
    bookings: [{ start: 780, end: 840, label: 'Existing Booking' }],
  },
];
