import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Halls from '../../../src/services/app/page/halls'

const meta = {
  id: 'app-halls',
  title: '사용자/공간',
  component: Halls,
  parameters: { nextjs: { navigation: { pathname: '/halls' } } },
} satisfies Meta<typeof Halls>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
