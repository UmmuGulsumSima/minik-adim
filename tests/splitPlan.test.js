import assert from 'node:assert/strict'
import test from 'node:test'
import { guessCategory, splitIntoSteps, splitObjectives } from '../src/utils/splitPlan.js'

test('separates meeting and homework into relevant ordered steps', () => {
  const title = 'Yarın bir toplantım var burada aynı zamanda bir ödevimi bitirmem gerekiyor'
  const objectives = splitObjectives(title)
  const steps = splitIntoSteps(title)

  assert.equal(objectives.length, 2)
  assert.equal(guessCategory(title), 'genel')
  assert.ok(steps.some((step) => step.text.startsWith('Toplantı ·')))
  assert.ok(steps.some((step) => step.text.startsWith('Ödev ·')))
  assert.ok(!steps.some((step) => step.text.includes('bulaşık')))
})

test('does not classify homework as cleaning based on the letters in ödev', () => {
  assert.equal(guessCategory('Ödevimi yarın bitirmem gerekiyor'), 'yazma')
})

test('keeps a shared action with its list instead of splitting it into unrelated objectives', () => {
  assert.deepEqual(splitObjectives('Notları ve kaynakları bir araya getir'), [
    'Notları ve kaynakları bir araya getir',
  ])
})

test('splits two independent actions joined with ve or hem ... hem de', () => {
  assert.equal(splitObjectives('Toplantıya hazırlan ve ödevimi bitir').length, 2)
  assert.equal(splitObjectives('Hem toplantıya hazırlan hem de ödevimi bitir').length, 2)
})

test('splits distinct task types even when they are written without punctuation', () => {
  const title = 'final sunumun-mu hazırlamam yemek yapmam evi temizlemem lazım'
  const objectives = splitObjectives(title)
  const steps = splitIntoSteps(title)

  assert.equal(objectives.length, 3)
  assert.equal(guessCategory(title), 'genel')
  assert.ok(steps.some((step) => step.text.startsWith('Sunum ·')))
  assert.ok(steps.some((step) => step.text.startsWith('Yemek ·')))
  assert.ok(steps.some((step) => step.text.startsWith('Düzen ·')))
})
