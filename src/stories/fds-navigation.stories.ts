import { StoryObj, StoryFn } from '@storybook/web-components'
import { html } from 'lit'
import { expect } from '@storybook/test'
import '../define/fds-navigation.js'
import { FdsNavigationItem, FdsNavigationVariant, FdsNavigationItemPosition } from '../navigation.js'

const items: FdsNavigationItem[] = [
  { label: 'Areatool', value: 'home', href: '#home' },
  { label: 'History', value: 'history', href: '#history' },
  { label: 'Settings', value: 'settings', position: FdsNavigationItemPosition.right, icon: 'settings' },
]

export default {
  title: 'Navigation',
  parameters: {
    componentSubtitle: 'Primary and secondary navigation headers',
    docs: {
      description: {
        component:
          "`import '@fintraffic/fds-coreui-components/dist/define/fds-navigation'`<br>\
          `import { FdsNavigationItem, FdsNavigationItemPosition, FdsNavigationVariant } from '@fintraffic/fds-coreui-components'`<br><br>\
          Element: `<fds-navigation>`",
      },
    },
    actions: {
      handles: ['click'],
    },
  },
  args: {
    variant: FdsNavigationVariant.primary,
    items: items,
    selected: items[0],
    select: undefined,
    verticalMenuNavText: 'Menu',
    slot: true,
  },
  argTypes: {
    variant: {
      options: Object.keys(FdsNavigationVariant),
      control: { type: 'select' },
      description:
        'Type of navigation header. <br><br>\
        `FdsNavigationVariant`',
      table: {
        category: 'Properties',
        defaultValue: { summary: `'${FdsNavigationVariant.primary}'` },
      },
    },
    items: {
      description:
        'Supply href for a native link. Items without href are buttons that emit select. In addition to label and value, an item can have an optional icon and its position can be set to be left (default) or right.  <br><br>\
        `FdsNavigationItem[]`',
      table: {
        category: 'Properties',
        defaultValue: { summary: '[]' },
      },
    },
    selected: {
      description:
        'Selected destination. <br><br>\
        `FdsNavigationItem`',
      table: {
        category: 'Properties',
        defaultValue: { summary: 'undefined' },
      },
    },
    verticalMenuNavText: {
      description:
        'Text for the vertical menu navigation button. <br><br>\
        `string`',
      table: {
        category: 'Properties',
        defaultValue: { summary: '' },
      },
    },
    'vertical-menu-threshold': {
      description:
        'Width of this navigation element in pixels in which the navigation header is rendered as a vertical menu header. The value should be given as an attribute and it cannot be changed later. <br><br>\
        `number`',
      table: {
        category: 'Attributes',
        defaultValue: { summary: '768' },
      },
    },
    select: {
      description:
        "Event that is dispatched when a destination is clicked. The value is in the event's details field. <br><br> \
      `CustomEvent<FdsNavigationItem>`",
      table: { category: 'Events' },
      name: '@select',
      control: false,
    },
    slot: {
      description: 'Default slot. Container for navigation header, e.g. a logo.',
      table: { category: 'Slots' },
      name: '',
    },
  },
}

const Template: StoryFn = ({ variant, slot, verticalMenuNavText }) => {
  const headerEl = slot ? html`<div style="display: flex; align-items: center;">Header</div>` : null
  return html`<div style="height: 300px;">
    <fds-navigation
      .variant=${variant}
      .items=${items}
      .selected=${items[0]}
      .verticalMenuNavText=${verticalMenuNavText}
      @select="${(event: CustomEvent<FdsNavigationItem>): void => console.log('@select', event.detail)}"
    >
      ${headerEl}
    </fds-navigation>
  </div>`
}

export const Navigation: StoryObj = {
  render: Template,
  play: async ({ canvasElement }) => {
    const nav = canvasElement.querySelector('fds-navigation')!
    await nav.updateComplete
    const root = nav.shadowRoot!
    const link = root.querySelector<HTMLAnchorElement>('a[href="#history"]')!
    const action = root.querySelector<HTMLButtonElement>('li button')!

    await expect(link.textContent?.trim()).toBe('History')
    await expect(action.type).toBe('button')
    const selections: FdsNavigationItem[] = []
    const selected = (event: Event): void => {
      selections.push((event as CustomEvent<FdsNavigationItem>).detail)
    }
    // Cancel navigation after checking that the component left it to the browser.
    const click = (options: MouseEventInit): boolean => {
      let prevented = false
      root.addEventListener(
        'click',
        event => {
          prevented = event.defaultPrevented
          event.preventDefault()
        },
        { once: true }
      )
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...options }))
      return prevented
    }

    nav.addEventListener('select', selected)
    try {
      for (const options of [{ ctrlKey: true }, { metaKey: true }, { button: 1 }]) {
        await expect(click(options)).toBe(false)
      }
      await expect(selections).toHaveLength(0)
      await expect(click({})).toBe(false)
      await nav.updateComplete
      await expect(link.getAttribute('aria-current')).toBe('page')
      action.click()
      await expect(selections).toEqual([items[1], items[2]])
    } finally {
      nav.removeEventListener('select', selected)
      nav.selected = items[0]
    }
  },
}
