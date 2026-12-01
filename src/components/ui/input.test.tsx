import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

it.each([['Input', Input], ['Textarea', Textarea]] as const)('%s keeps 16 px on touch and uses 14 px with a mouse', (_, Control) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(<Control />)
  const classes = [...host.firstElementChild!.classList]
  expect(classes).not.toContain('md:text-sm')
  expect(classes).toEqual(expect.arrayContaining(['text-base', 'not-any-pointer-coarse:text-sm']))
})
