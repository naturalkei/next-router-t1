import { describe, expect, it } from 'vitest'

const APP_NAME = 'next-router-t1'

describe('scaffold', () => {
  it('exposes the app name constant', () => {
    expect(APP_NAME).toBe('next-router-t1')
  })
})
