// Loads a file that was split off the main code. While a new version is being published that file can be missing
// for a moment, so wait and reload the page a few times before showing an error.
const KEY = 'iv-reloads'

export async function load(get) {
  try {
    const file = await get()
    sessionStorage.removeItem(KEY)
    return file
  } catch (error) {
    const tries = Number(sessionStorage.getItem(KEY)) || 0
    if (tries >= 3) {
      sessionStorage.removeItem(KEY) // "Try again" starts over
      throw error
    }
    sessionStorage.setItem(KEY, tries + 1)
    await new Promise((done) => setTimeout(done, 1500 * (tries + 1)))
    location.reload()
    return new Promise(() => {}) // keep "Loading..." on screen until the reload
  }
}
