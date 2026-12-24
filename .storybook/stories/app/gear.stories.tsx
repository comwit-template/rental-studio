import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import GearPage from '../../../src/services/app/page/gear'

const meta = {
  id: 'app-gear',
  title: '사용자/장비',
  component: GearPage,
  parameters: { nextjs: { navigation: { pathname: '/gear' } } },
} satisfies Meta<typeof GearPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
