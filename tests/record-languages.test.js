import { beforeAll, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createI18n } from '@museumwnf/viewer-core/i18n'
import { loadEntities } from '@museumwnf/viewer-core'
import { RecordView } from '../src/views/index.js'
import { layoutTexts } from './helpers.js'

// A file of its own, so that no other test has loaded 'languages' first: the
// route below lists only the record's entity, as baroqueart's and
// sharinghistory's item and partner routes do.

async function settle(predicate, tries = 200) {
  for (let i = 0; i < tries && !predicate(); i++) await new Promise((r) => setTimeout(r, 5))
  await nextTick()
}

beforeAll(async () => {
  await loadEntities(['publications'])
})

describe('RecordView language switcher', () => {
  it('names a language the site does not declare in itself, without the route loading languages', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<p>home</p>' } },
        { path: '/publication/:id', name: 'publication', component: { template: '<p>p</p>' }, meta: { entities: ['publications'] } },
      ],
    })
    await router.push('/publication/pub-vm')
    await router.isReady()
    const i18n = createI18n({ locale: 'en', messages: { en: layoutTexts } })
    // The header slot gets the switcher's entries whatever their number (the
    // band itself waits for two languages; this record has one).
    const wrapper = mount(RecordView, {
      props: { spec: { entity: 'publications', fields: [] }, id: 'pub-vm' },
      slots: { header: '<template #header="{ languages }"><b v-for="l in languages" :key="l.code" class="label">{{ l.label }}</b></template>' },
      global: { plugins: [i18n, router] },
    })
    const labels = () => wrapper.findAll('.label').map((b) => b.text())
    // The fixture manifest declares fr, en and de; the record is in Arabic.
    await settle(() => labels().includes('العربية'))
    expect(labels()).toContain('العربية')
    expect(labels()).not.toContain('AR')
  })
})
