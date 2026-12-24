# Data-fetching pattern for queries

Use a simple two-part structure to fetch and display data:

1. **Presentation component** (`XxxUI.tsx`): renders the successful state and requires complete data.
2. **Page/container** (`page.tsx`): runs the query and handles loading, errors, and success.

This separation keeps UI components easy to test and reuse with fixture data, while the container retains access to the typed RPC errors. Call `useQuery` directly in the container instead of adding a hook that only returns `useQuery(...)`.

## When to create a custom hook

Create a hook when it contains logic beyond calling a query or mutation, such as:

- Transformations or derived state.
- Multiple queries or mutations composed together.
- Local interaction state, such as favorites or selections.
- Complex form validation, submission, or side effects.
- Behavior shared by multiple components.

Hooks such as `useCreatePlaceForm`, `useOnboardingForm`, and `usePlaceFavorite` contain this kind of logic. A hook that only wraps `useQuery(getPlaceByIdOptions(id))` is usually unnecessary.

## Query example

The presentation component handles only valid data:

```tsx
import type { Place } from "@/server/schemas/place"

interface PlaceDetailUIProps {
  place: Place
}

export function PlaceDetailUI({ place }: PlaceDetailUIProps) {
  return (
    <div>
      <h1>{place.name}</h1>
      <p>{place.description}</p>
    </div>
  )
}
```

The page/container handles the query states and renders the presentation component after success:

```tsx
"use client"

import { useQuery } from "@tanstack/react-query"
import { getPlaceByIdOptions } from "@/data-access/places"
import { PlaceDetailUI } from "./-components/PlaceDetailUI"

export default function PlaceDetailPage({ placeId }: { placeId: number }) {
  const { data: place, isLoading, error } = useQuery(getPlaceByIdOptions(placeId))

  if (isLoading) return <LoadingSkeleton />

  if (error) {
    let message = "Something went wrong."

    error.match({
      Unauthenticated: () => {
        message = "You must be logged in."
      },
      PlaceNotFound: () => {
        message = "This place does not exist."
      },
      OrElse: () => {
        message = "Something went wrong."
      },
    })

    return <p role="alert">{message}</p>
  }

  if (!place) return null
  return <PlaceDetailUI place={place} />
}
```

Handle all three states: loading, error, and success. Use the RPC error's `match()` method to retain type-safe handling. Keep error objects out of presentation components, and give those components non-null data rather than making them handle query state.

## Mutation example

For mutations, handle typed errors and success feedback in the hook that owns the form or action:

```tsx
const { mutate } = useMutation({
  ...createPlaceOptions,
  onError: (error) => {
    error.match({
      Unauthenticated: () => toast.error("You must be logged in."),
      UploadError: (cause) => toast.error(`Upload failed: ${cause.fileName}`),
      OrElse: () => toast.error("Something went wrong."),
    })
  },
  onSuccess: () => toast.success("Place created."),
})
```

## Guidelines

- Keep query loading and error handling in the page/container.
- Keep presentation components focused on rendering successful data.
- Call `useQuery` directly for simple queries; avoid one-line custom-hook wrappers.
- Use custom hooks when they encapsulate real form, state, composition, or reuse logic.
- For nullable form fields, map `null` to an appropriate input value, for example `value={field.state.value ?? ""}`.
