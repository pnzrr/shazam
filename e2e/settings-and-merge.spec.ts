import { expect, test } from './fixtures.js'

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop header and card actions')
})

test('an optional missing tool sits in the settings menu, not over the board', async ({ board }) => {
  await board.getByRole('heading', { name: 'Waiting on my review' }).waitFor()
  await expect(board.getByText('not found on PATH')).toHaveCount(0)
  await board.getByRole('button', { name: 'Settings' }).click()
  const menu = board.getByRole('menu')
  await expect(menu.getByText('not found on PATH')).toBeVisible()
  await expect(menu.getByRole('menuitemradio', { name: /System/ })).toHaveAttribute('aria-checked', 'true')
  await menu.getByRole('menuitemradio', { name: 'Dark', exact: true }).click()
  await expect(board.locator('html')).toHaveClass(/dark/)
  await menu.getByRole('menuitemcheckbox', { name: 'Compact cards' }).click()
  await expect(board.locator('[data-density="compact"]').first()).toBeAttached()
  await board.screenshot({ path: 'test-results/settings-menu.png' })
  await menu.getByRole('menuitem', { name: /Open on your phone/ }).click()
  await expect(board.getByRole('dialog', { name: 'Open on your phone' })).toBeVisible()
})

test('merge asks first, in a popover beside the button', async ({ board }) => {
  await board.getByRole('heading', { name: 'Waiting on my review' }).waitFor()
  const bump = board.locator('[data-item-id]', { hasText: 'Bump cloudflared' })
  const merge = bump.getByRole('button', { name: /^Merge/ }).first()
  await merge.click()
  const confirm = board.getByRole('dialog').filter({ hasText: /#\d+\?/ })
  await expect(confirm).toBeVisible()
  // Pinned to the button, not centered on the page.
  const button = (await merge.boundingBox())!
  const box = (await confirm.boundingBox())!
  expect(Math.abs(box.y + box.height - button.y)).toBeLessThan(24)
  expect(Math.abs(box.x + box.width - (button.x + button.width))).toBeLessThan(60)
  await expect(confirm.getByRole('button', { name: 'Merge' })).toBeFocused()
  await bump.screenshot({ path: 'test-results/merge-confirm.png' })
  await board.keyboard.press('Escape')
  await expect(confirm).toHaveCount(0)
})
