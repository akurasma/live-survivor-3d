import { defineConfig } from 'vite';

// GitHub Pages のリポジトリ名を変更した場合は、下のパスも変更してください。
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/live-survivor-3d/' : '/',
});
