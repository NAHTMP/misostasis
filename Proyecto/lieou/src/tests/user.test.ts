import { expect, test } from "vitest"
import { DBTest } from "./util"
import { Effect, Layer } from "effect"
import { UserRepository } from "@/server/repositories/user"

test("creates a user with the supplied profile data", async () => {
  const program = Effect.gen(function* () {
    const newUser = yield* UserRepository.create({ 
      clerk_id: "clerk-fake-id",
      email: "fake@email.com",
      fullName: "Fake User",
      role: "explorer"
    })
    return newUser
  })

  const testLayer = Layer.provide(UserRepository.DefaultWithoutDependencies, DBTest)

  const result = await Effect.runPromise(program.pipe(Effect.provide(testLayer)))

  expect(result).toBeDefined()
  expect(result.id).toBeDefined()
  expect(result.clerk_id).toBe("clerk-fake-id")
  expect(result.role).toBe("explorer")
  expect(result.email).toBe("fake@email.com")
  expect(result.fullName).toBe("Fake User")
})