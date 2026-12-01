import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// พื้นดำ ตัวหนังสือเทาหม่น อ่านนาน ๆ ไม่แสบตา
// ตัวหนังสือของแอปเอง (เมนู ปุ่ม ป้าย) แอปไม่ยอมให้จางกว่า #acacac บนพื้นดำ
// ส่วนข้อความในแชตตั้งสีเองได้ แต่ต้องตัดกับพื้นอย่างน้อย 3:1 (#5a5a5a ขึ้นไปบนพื้นดำ)
// ฟองข้อความของผู้ใช้ให้พื้นดำด้วย ข้อความจะได้หม่นเท่ากัน แยกด้วยเส้นขอบบาง ๆ แทน
// ถ้าสีข้อความตัดกับพื้นไม่ถึงเกณฑ์ แอปจะกลับไปใช้สีของมันเอง ซึ่งสว่างกว่า จึงกำหนดพื้นข้อความเป็นดำให้ชัดด้วย
const MESSAGE_TEXT = '#646464'
const MESSAGE_HEADING = '#6e6e6e'

const { theme, problems } = makeColors({
  label: 'Soft grey',
  only: 'dark',
  roles: { accent: '#6f8fb3', danger: '#b36a62', success: '#6f9a6a', warning: '#b3925a', pro: '#8f7aa8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#020202',
        'surface-2': '#040404',
        'surface-3': '#050505',
        'text-primary': '#acacac',
        'text-secondary': '#949494',
        'text-muted': '#848484',
      },
    },
  },
})

const dark = theme.inputs.dark as Record<string, string>
dark['bg-user-message'] = '#000000'
dark['bg-assistant-message'] = '#000000'
dark['text-user-message'] = MESSAGE_TEXT
dark['text-assistant-message'] = MESSAGE_TEXT

const BASE: ThemeSetArgs = { colors: theme }

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { color: MESSAGE_TEXT },
    Heading: { color: MESSAGE_HEADING },
    UserMessage: { backgroundColor: '#000000', borderColor: '#262626', borderWidth: 1 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set

    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })
}
