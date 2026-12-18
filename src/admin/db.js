import { createClient } from '@supabase/supabase-js'

// Admin only. The public site talks to PostgREST with plain fetch; here supabase-js handles the login session,
// token refresh and photo uploads. Access is enforced by RLS (public.is_editor() to change, public.is_team() to look), not by the admin pages.
export const db = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

// supabase-js returns { data, error }; throw so callers can use try/catch
export async function q(promise) {
  const { data, error } = await promise
  if (error) throw error
  return data
}

// Supabase Edge Functions. The public key opens Supabase's lock on functions, the function itself checks who the signed-in user is
export async function callFunction(name, body) {
  const { data: { session } } = await db.auth.getSession()
  const headers = { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`, ...(session && { 'x-admin-token': session.access_token }) }
  const { data, error } = await db.functions.invoke(name, { body, headers })
  if (error) throw error
  return data
}
// the team function answers with a sentence for people when something is wrong
export const callTeam = (body) => callFunction('admin-team', body).catch(async (e) => {
  const answer = await e.context?.json?.().catch(() => null)
  throw new Error(answer?.error ?? 'No connection. Please try again.', { cause: e })
})

/* photos: all of them live in the "trips" bucket, site content under site/ */

export const photoTypes = 'image/webp,image/jpeg,image/png,image/avif'
const isBucketPath = (v) => Boolean(v) && !/^(https?:)?\/|^data:/.test(v)

// phone photos are 3-10 MB: shrink them in the browser so pages stay fast and the free storage lasts
async function shrink(file, max = 1600) {
  const img = await createImageBitmap(file).catch(() => { throw new Error(`Can't read ${file.name}. Please use a JPG, PNG or WebP photo.`) })
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * scale), height: Math.round(img.height * scale) })
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82))
  // browsers that can't write webp hand back a png: use jpeg there, unless the original may be transparent
  const webp = await blob('image/webp')
  if (webp.type === 'image/webp') return webp
  return file.type === 'image/png' ? webp : blob('image/jpeg')
}

// -> path in the bucket
export async function uploadPhoto(folder, file) {
  const small = await shrink(file)
  const name = file.name.toLowerCase().replace(/\.[^.]*$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40)
  const path = `${folder}/${Date.now()}-${name}.${small.type.split('/')[1].replace('jpeg', 'jpg')}`
  await q(db.storage.from('trips').upload(path, small, { cacheControl: '31536000', upsert: false, contentType: small.type }))
  return path
}

// best effort: what the site shows is decided by the database rows, not by the files
export const removePhotos = (paths) => {
  const own = paths.filter(isBucketPath)
  if (own.length) db.storage.from('trips').remove(own)
}
