import { ChevronDown, Loader2 } from 'lucide-react'
import { type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { BUTTON_SOFT } from './chips.js'

type ButtonColor = keyof typeof BUTTON_SOFT

export interface SplitActionButtonProps {
  label: string
  /** Rendered after the label, for a state marker like a pending-checks "!". */
  suffix?: ReactNode
  color: ButtonColor
  /** Shown on the primary half, which acts immediately with no confirmation. */
  primaryTooltip: string
  busy?: boolean
  /** When set the button is inert and the text explains why. */
  blockedReason?: string | null
  /**
   * Stamped on the primary half as data-card-action, so the board's single-key
   * shortcuts can find and click this button on the selected card. The caret
   * half stays untagged: a shortcut always means the primary action.
   */
  cardAction?: string
  onPrimary: () => void
  /**
   * When set, the primary half asks first, in a small popover pinned to the
   * button rather than a dialog in the middle of the screen: the question
   * appears where the click (or the keyboard shortcut) happened, and Enter
   * confirms because the confirm button takes focus.
   */
  confirm?: { title: ReactNode; detail?: ReactNode; label: string }
  menu: { label: string; onSelect: () => void }[]
}

/**
 * The primary half commits straight away unless `confirm` is set - most of
 * these are reversible on GitHub, and a confirmation on every one made the
 * common path slow. A merge is the exception and asks in place. Anything that
 * wants a comment first lives behind the caret.
 */
export function SplitActionButton({
  label,
  suffix,
  color,
  primaryTooltip,
  busy,
  blockedReason,
  cardAction,
  onPrimary,
  confirm,
  menu,
}: SplitActionButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const confirmRef = useRef<HTMLButtonElement>(null)

  if (blockedReason) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {/* Tagged even though inert: the shortcut handler checks disabled
              itself, and finding a disabled button beats finding nothing. */}
          <Button size="xs" className={cn('text-sm', BUTTON_SOFT.gray)} disabled data-card-action={cardAction}>
            {label}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{blockedReason}</TooltipContent>
      </Tooltip>
    )
  }

  const group = (
    <div className="flex">
      {/* Held shut while the confirm popover is up, so the two do not stack. */}
      <Tooltip open={confirming ? false : undefined}>
        <TooltipTrigger asChild>
          <Button
            size="xs"
            className={cn('rounded-r-none text-sm', BUTTON_SOFT[color])}
            disabled={busy}
            data-card-action={cardAction}
            onClick={confirm ? () => setConfirming(true) : onPrimary}
          >
            {busy ? <Loader2 className="animate-spin" /> : null}
            {label}
            {suffix}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{primaryTooltip}</TooltipContent>
      </Tooltip>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="xs"
            className={cn('ml-px rounded-l-none px-1', BUTTON_SOFT[color])}
            disabled={busy}
            aria-label={`More ${label.toLowerCase()} options`}
          >
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {menu.map((item) => (
            <DropdownMenuItem key={item.label} onSelect={item.onSelect}>
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )

  if (!confirm) return group

  return (
    <Popover open={confirming} onOpenChange={setConfirming}>
      <PopoverAnchor asChild>{group}</PopoverAnchor>
      <PopoverContent
        side="top"
        align="end"
        className="w-64 p-3"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          confirmRef.current?.focus()
        }}
      >
        <div className="flex flex-col gap-1 text-sm">
          <span className="font-medium">{confirm.title}</span>
          {confirm.detail ? <span className="text-xs text-muted-foreground">{confirm.detail}</span> : null}
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button size="xs" variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
          <Button
            ref={confirmRef}
            size="xs"
            className={cn('text-sm', BUTTON_SOFT[color])}
            onClick={() => {
              setConfirming(false)
              onPrimary()
            }}
          >
            {confirm.label}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
