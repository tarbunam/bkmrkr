import { BookmarkOrganizer } from "./bookmarks"
import { configureDarkMode } from "./darkmode"
import { loadConfiguration } from "./gen/configuration"
import { CommandPalette } from "./palette"


BookmarkOrganizer.configure()
CommandPalette.configure()
configureDarkMode()
loadConfiguration()
