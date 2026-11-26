import { useOutletContext } from 'react-router'
import type { RoomDTO } from '@/shared/events'

export interface ChatOutletContext {
  rooms: RoomDTO[]
  roomsLoading: boolean
}

export const useChatContext = () => useOutletContext<ChatOutletContext>()
