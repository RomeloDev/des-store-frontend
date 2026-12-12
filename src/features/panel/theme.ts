import localFont from 'next/font/local'

const quicksand = localFont({ src: './fonts/quicksand-latin.woff2', weight: '300 700', display: 'swap' })

export const panelTheme = `${quicksand.className} [color-scheme:light] [--panel-blue:#0033a0] [--panel-yellow:#ffd700] [--panel-neutral:#f5f5f5] [--panel-text:#333333] [--panel-orange:#ff6600] bg-[var(--panel-neutral)] text-[var(--panel-text)]`
