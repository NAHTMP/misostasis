/**
 * @vitest-environment jsdom
 */

import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { PlaceFormActions } from "./PlaceFormActions"

afterEach(cleanup)

test("resets the form when the reset button is clicked", () => {
  const onReset = vi.fn()
  render(<PlaceFormActions onReset={onReset} />)

  fireEvent.click(screen.getByRole("button", { name: "Reset" }))

  expect(onReset).toHaveBeenCalledOnce()
})
