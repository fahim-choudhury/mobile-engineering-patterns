// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import d2 from 'astro-d2';
import { satteri } from '@astrojs/markdown-satteri';
import baseLinks from './plugins/base-links.mjs';

// GitHub Pages project site: https://fahim-choudhury.github.io/mobile-engineering-patterns/
const site = 'https://fahim-choudhury.github.io';
const base = '/mobile-engineering-patterns';

export default defineConfig({
	site,
	base,
	// The sample projects' build output is large and never part of the site.
	vite: { server: { watch: { ignored: ['**/samples/**/{node_modules,build,.gradle,.dart_tool,Pods,DerivedData}/**'] } } },
	markdown: { processor: satteri({ hastPlugins: [baseLinks(base)] }) },
	integrations: [
		// D2 diagrams are written inline as ```d2 code blocks and rendered at build time.
		// useD2js runs D2 through WebAssembly, so no d2 binary is needed.
		d2({
			sketch: true,
			layout: 'elk',
			pad: 40,
			inline: true,
			// One light theme; custom.css inverts it when Starlight is in dark mode,
			// so diagrams follow the site's theme toggle instead of the OS setting.
			theme: { dark: false },
			experimental: { useD2js: true },
		}),
		starlight({
			title: 'Mobile Engineering Patterns',
			description:
				'How Android, iOS, React Native, Flutter and Kotlin Multiplatform solve the same mobile problems.',
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				{ label: 'Start here', items: [{ autogenerate: { directory: 'start-here' } }] },
				{ label: 'Toolkits', items: [{ autogenerate: { directory: 'toolkits' } }] },
				{ label: 'Level 0: Foundations', items: [{ autogenerate: { directory: 'foundations' } }] },
				{ label: 'Level 1: Core app patterns', items: [{ autogenerate: { directory: 'core-patterns' } }] },
				{ label: 'Level 2: Shipping and operating', items: [{ autogenerate: { directory: 'shipping' } }] },
				{
					label: 'Level 3: Architecture at scale and cross-platform',
					items: [{ autogenerate: { directory: 'architecture' } }],
				},
			],
		}),
	],
});
