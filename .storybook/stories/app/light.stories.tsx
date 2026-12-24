import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import LightPage from '../../../src/services/app/page/light'

const meta = {
  id: 'app-light',
  title: '사용자/시간별 빛',
  component: LightPage,
  parameters: { nextjs: { navigation: { pathname: '/light' } } },
} satisfies Meta<typeof LightPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
