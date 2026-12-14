import { Monitor, Moon, Settings2, Smartphone, Sun, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { ToolCheck } from '../../shared/types.js'
import type { Appearance, AppearancePreference } from '../lib/appearance.js'
import type { Density } from '../lib/density.js'
import { PhoneLinkDialog } from './PhoneLinkDialog.js'

export interface SettingsMenuProps {
  themePreference: AppearancePreference
  appearance: Appearance
  onTheme: (preference: AppearancePreference) => void
  density: Density
  onToggleDensity: () => void
  /**
   * Optional tools that are missing or broken (an agent CLI you never
   * installed). They live here rather than as a banner over the board: they
   * cost you nothing until you reach for that agent, and a callout you cannot
   * dismiss is a permanent tax on the view.
   */
  toolNotes: ToolCheck[]
}

/**
 * The header's set-and-forget controls in one place: theme, density, the
 * phone link, and setup notes. The things you press every few minutes -
 * refresh, alerts - stay out on the header.
 */
export function SettingsMenu({
  themePreference,
  appearance,
  onTheme,
  density,
  onToggleDensity,
  toolNotes,
}: SettingsMenuProps) {
  const [phoneOpen, setPhoneOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label="Settings"
          >
            <Settings2 />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="text-xs text-muted-foreground">Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={themePreference}
            onValueChange={(value) => onTheme(value as AppearancePreference)}
          >
            <DropdownMenuRadioItem value="system" onSelect={(e) => e.preventDefault()}>
              <Monitor />
              System
              <span className="ml-auto text-xs text-muted-foreground">{appearance} now</span>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="light" onSelect={(e) => e.preventDefault()}>
              <Sun />
              Light
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark" onSelect={(e) => e.preventDefault()}>
              <Moon />
              Dark
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>

          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem
            checked={density === 'compact'}
            onCheckedChange={onToggleDensity}
            onSelect={(e) => e.preventDefault()}
          >
            Compact cards
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem onSelect={() => setPhoneOpen(true)}>
            <Smartphone />
            Open on your phone…
          </DropdownMenuItem>

          {toolNotes.length > 0 ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-muted-foreground">Setup</DropdownMenuLabel>
              {toolNotes.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-start gap-2 px-2 py-1.5 text-xs text-muted-foreground"
                >
                  <TriangleAlert className="size-3.5 shrink-0 translate-y-px text-amber-700 dark:text-warning" />
                  <span>
                    <span className="font-medium text-foreground">{tool.name}</span>:{' '}
                    {tool.detail ?? tool.status}
                  </span>
                </div>
              ))}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <PhoneLinkDialog open={phoneOpen} onOpenChange={setPhoneOpen} />
    </>
  )
}
