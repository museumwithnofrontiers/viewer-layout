import { beforeAll, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createI18n } from '@museumwnf/viewer-core/i18n'
import { loadEntities, useDataPackage } from '@museumwnf/viewer-core'
import ItemDetailView from '../src/dxa/ItemDetailView.vue'
import { StandaloneItemSheet } from '../src/standalone/index.js'
import { layoutTexts } from './helpers.js'

// The "Add to My Collection" link (inventory-app #2427) once a site has
// turned My Collection on: viewer-core's useMyCollection() is the gate and
// builds the address; the sheet passes it the record and its language.
const calls = []
vi.mock('@museumwnf/viewer-core', async (importOriginal) => {
  const core = await importOriginal()
  return {
    ...core,
    useMyCollection: () => ({
      enabled: true,
      url: 'https://my-collection.test/',
      addUrl: (record, lang) => {
        calls.push([record?.id, lang])
        return `https://my-collection.test/#/add?site=ceramics&id=${record.id}&lang=${lang}`
      },
    }),
  }
})

const texts = { ...layoutTexts, 'record.action.addToCollection': 'Add to my collection', 'record.sheet.sourceDatabase': 'Source database' }

async function settle(predicate, tries = 40) {
  for (let i = 0; i < tries && !predicate(); i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await nextTick()
  }
}

beforeAll(async () => {
  await loadEntities(['objects', 'partners', 'glossary'])
  await useDataPackage().loadTranslations('objects', 'en')
})

describe('ItemDetailView, My Collection on', () => {
  it("links to the address useMyCollection builds, in a new tab, with the record and the sheet's language", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: ['home:/', 'objects-list:/objects', 'objects-detail:/objects/:id', 'item:/item/:id', 'theme:/theme/:id', 'partners:/partners', 'partner:/partner/:id', 'timeline-entrance:/timeline']
        .map((r) => ({ name: r.split(':')[0], path: r.slice(r.indexOf(':') + 1), component: { template: '<p>page</p>' } })),
    })
    await router.push('/objects/o1')
    await router.isReady()
    const spec = {
      entity: 'objects',
      fields: [{ key: 'name', label: 'sheet.field.name', value: 'name' }],
      sourceDatabase: { addToCollection: {} },
    }
    const wrapper = mount(ItemDetailView, {
      props: { spec, id: 'o1' },
      global: { plugins: [createI18n({ locale: 'en', messages: { en: texts } }), router] },
    })
    await settle(() => wrapper.find('.mwnf-sheet-source__collection a').exists())
    const link = wrapper.find('.mwnf-sheet-source__collection a')
    expect(link.attributes('href')).toBe('https://my-collection.test/#/add?site=ceramics&id=o1&lang=en')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener')
    expect(link.text()).toContain('Add to my collection')
    expect(calls).toContainEqual(['o1', 'en'])
  })
})

describe('StandaloneItemSheet, My Collection on', () => {
  it("links under the pictures to the address useMyCollection builds, in a new tab, with the record and the page's language", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: ['home:/', 'objects-detail:/objects/:id']
        .map((r) => ({ name: r.split(':')[0], path: r.slice(r.indexOf(':') + 1), component: { template: '<p>page</p>' } })),
    })
    await router.push('/objects/o1')
    await router.isReady()
    const spec = { entity: 'objects', fields: [{ key: 'name', label: 'sheet.field.name', value: 'name' }] }
    const wrapper = mount(StandaloneItemSheet, {
      props: { spec, id: 'o1' },
      global: { plugins: [createI18n({ locale: 'en', messages: { en: texts } }), router] },
    })
    await settle(() => wrapper.find('.mwnf-standalone-item__add-link').exists())
    const link = wrapper.find('.mwnf-standalone-item__left .mwnf-standalone-item__add-link')
    expect(link.attributes('href')).toBe('https://my-collection.test/#/add?site=ceramics&id=o1&lang=en')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener')
    expect(link.text()).toBe('Add to my collection')
  })
})
