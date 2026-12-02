import { lazy } from 'react'

export const lazyWithMinDelay = (importFunc, minDelay = 1000) => {
  return lazy(() => {
    const startTime = Date.now()

    return importFunc().then((module) => {
      const elapsed = Date.now() - startTime

      if (elapsed < minDelay) {
        return new Promise((resolve) =>
          setTimeout(() => resolve(module), minDelay - elapsed)
        )
      }

      return module
    })
  })
}
