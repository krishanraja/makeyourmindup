import { describe, test } from 'node:test'
import { strict as assert } from 'node:assert'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Picture } from '../components/edition/Story'
import { roomPhotos, roomSrcSet } from '../lib/room-photos'
import { generateStaticParams, GET } from '../app/room-photos/[name]/route'
import sharp from 'sharp'
import { DEFAULT_IMAGE, ROOM_IMAGE } from '../lib/room-images'

const photos = [...Object.values(ROOM_IMAGE), DEFAULT_IMAGE]
const render = (src: string, priority = false) => renderToStaticMarkup(createElement(Picture, { src, priority, alt: 'Test credit' }))

describe('Returning to an Edition with cold pictures', () => {
  test('every room and the default can load without a runtime conversion', () => {
    assert.equal(new Set(photos).size, 7)
    for (const src of photos) {
      const html = render(src)
      assert.doesNotMatch(html, /\/_next\/image/)
      assert.match(html, /<source [^>]*type="image\/avif"/)
      assert.ok(html.includes('src="' + src + '"'))
      assert.match(html, /loading="lazy"/)
      assert.match(html, /alt="Test credit"/)
    }
  })

  test('source options do not occupy a grid cell beside the picture', () => {
    assert.match(render(DEFAULT_IMAGE), /<source [^>]*style="display:none"/)
  })

  test('the lead requests one responsive photograph without preloading the original', () => {
    const html = render(ROOM_IMAGE.music, true)
    assert.match(html, /\/room-photos\/headphones-384\.avif 384w/)
    assert.match(html, /\/room-photos\/headphones-1024\.avif 1024w/)
    assert.match(html, /fetchpriority="high"/i)
    assert.doesNotMatch(html, /loading="lazy"|<link[^>]*href="\/hub\/headphones\.jpg"/)
  })

  test('individual photographs and publication artwork retain their existing handling', () => {
    assert.match(render('/hub/people/motson.jpg'), /\/_next\/image/)
    const other = render('https://media.example.invalid/still.jpg')
    assert.doesNotMatch(other, /\/room-photos\/|\/_next\/image/)
    assert.match(other, /src="https:\/\/media\.example\.invalid\/still.jpg"/)
  })
})

describe('The static picture set', () => {
  test('all 35 entries are distinct house files and no other paths are produced', async () => {
    assert.equal(roomPhotos.length, 35)
    assert.equal(new Set(generateStaticParams().map(({ name }) => name)).size, 35)
    for (const { name, width, src } of roomPhotos) {
      assert.ok(photos.includes(src))
      assert.ok(roomSrcSet(src)?.includes('/room-photos/' + name + ' ' + width + 'w'))
    }
    assert.equal(roomSrcSet('/hub/people/motson.jpg'), undefined)
    assert.equal(roomSrcSet('https://media.example.invalid/still.jpg'), undefined)
    const response = await GET(new Request('http://localhost/room-photos/absent.avif'), { params: Promise.resolve({ name: 'absent.avif' }) })
    assert.equal(response.status, 404)
  })

  test('the selected local photo has the declared image type and width', async () => {
    const name = 'headphones-384.avif'
    const response = await GET(new Request('http://localhost/room-photos/' + name), { params: Promise.resolve({ name }) })
    assert.equal(response.headers.get('Content-Type'), 'image/avif')
    const info = await sharp(Buffer.from(await response.arrayBuffer())).metadata()
    assert.equal(info.width, 384)
    assert.equal(info.compression, 'av1')
  })
})
