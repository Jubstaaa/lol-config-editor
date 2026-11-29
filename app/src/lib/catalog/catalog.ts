import type { TabDef } from './catalog.types'

import { GAME_TAB } from './catalog.game'
import { INTERFACE_TAB } from './catalog.interface'
import { SOUND_TAB } from './catalog.sound'
import { VIDEO_TAB } from './catalog.video'

export const TABS: TabDef[] = [VIDEO_TAB, SOUND_TAB, INTERFACE_TAB, GAME_TAB]
