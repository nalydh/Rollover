/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
  	extend: {
  		// Height breakpoints for full-viewport screens (auth pages): only on desktop widths.
  		screens: {
  			tall: { raw: "(min-width: 1024px) and (min-height: 860px)" },
  			taller: { raw: "(min-width: 1024px) and (min-height: 1000px)" },
  		},
  		colors: {
  			/* Rollover tokens */
  			canvas: 'rgb(var(--canvas) / <alpha-value>)',
  			surface: {
  				DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
  				sunken: 'rgb(var(--surface-sunken) / <alpha-value>)'
  			},
  			'card-edge': 'rgb(var(--card-edge) / var(--card-edge-alpha))',
  			line: 'rgb(var(--line) / <alpha-value>)',
  			'control-edge': 'rgb(var(--control-edge) / <alpha-value>)',
  			ink: {
  				DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
  				muted: 'rgb(var(--ink-muted) / <alpha-value>)'
  			},
  			night: {
  				DEFAULT: 'rgb(var(--night) / <alpha-value>)',
  				raised: 'rgb(var(--night-raised) / <alpha-value>)'
  			},
  			'on-night': {
  				DEFAULT: 'rgb(var(--on-night) / <alpha-value>)',
  				muted: 'rgb(var(--on-night-muted) / <alpha-value>)'
  			},
  			lime: 'rgb(var(--lime) / <alpha-value>)',
  			'on-lime': 'rgb(var(--on-lime) / <alpha-value>)',
  			lavender: {
  				DEFAULT: 'rgb(var(--lavender) / <alpha-value>)',
  				soft: 'rgb(var(--lavender-soft) / <alpha-value>)',
  				strong: 'rgb(var(--lavender-strong) / <alpha-value>)'
  			},
  			'on-lavender': 'rgb(var(--on-lavender) / <alpha-value>)',
  			coral: 'rgb(var(--coral) / <alpha-value>)',
  			action: {
  				DEFAULT: 'rgb(var(--action) / <alpha-value>)',
  				hover: 'rgb(var(--action-hover) / <alpha-value>)'
  			},
  			'on-action': 'rgb(var(--on-action) / <alpha-value>)',
  			focus: 'rgb(var(--focus) / <alpha-value>)',
  			gain: {
  				DEFAULT: 'rgb(var(--gain) / <alpha-value>)',
  				soft: 'rgb(var(--gain-soft) / <alpha-value>)'
  			},
  			loss: {
  				DEFAULT: 'rgb(var(--loss) / <alpha-value>)',
  				soft: 'rgb(var(--loss-soft) / <alpha-value>)'
  			},
  			'on-loss': 'rgb(var(--on-loss) / <alpha-value>)',
  			warn: 'rgb(var(--warn) / <alpha-value>)',
  			streak: 'rgb(var(--streak) / <alpha-value>)',

  			/* shadcn/ui names, aliased to the tokens above in globals.css */
  			background: 'rgb(var(--background) / <alpha-value>)',
  			foreground: 'rgb(var(--foreground) / <alpha-value>)',
  			primary: {
  				DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
  				foreground: 'rgb(var(--primary-foreground) / <alpha-value>)'
  			},
  			accent: {
  				DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
  				foreground: 'rgb(var(--accent-foreground) / <alpha-value>)'
  			},
  			card: {
  				DEFAULT: 'rgb(var(--card) / <alpha-value>)',
  				foreground: 'rgb(var(--card-foreground) / <alpha-value>)'
  			},
  			popover: {
  				DEFAULT: 'rgb(var(--popover) / <alpha-value>)',
  				foreground: 'rgb(var(--popover-foreground) / <alpha-value>)'
  			},
  			secondary: {
  				DEFAULT: 'rgb(var(--secondary) / <alpha-value>)',
  				foreground: 'rgb(var(--secondary-foreground) / <alpha-value>)'
  			},
  			muted: {
  				DEFAULT: 'rgb(var(--muted) / <alpha-value>)',
  				foreground: 'rgb(var(--muted-foreground) / <alpha-value>)'
  			},
  			destructive: {
  				DEFAULT: 'rgb(var(--destructive) / <alpha-value>)',
  				foreground: 'rgb(var(--destructive-foreground) / <alpha-value>)'
  			},
  			border: 'rgb(var(--border) / <alpha-value>)',
  			input: 'rgb(var(--input) / <alpha-value>)',
  			ring: 'rgb(var(--ring) / <alpha-value>)',
  			chart: {
  				'1': 'rgb(var(--chart-1) / <alpha-value>)',
  				'2': 'rgb(var(--chart-2) / <alpha-value>)',
  				'3': 'rgb(var(--chart-3) / <alpha-value>)',
  				'4': 'rgb(var(--chart-4) / <alpha-value>)',
  				'5': 'rgb(var(--chart-5) / <alpha-value>)'
  			}
  		},
  		fontFamily: {
  			/* Inter: body copy, labels, table text */
  			sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			/* Space Grotesk: numbers, titles, buttons, nav */
  			display: ['var(--font-space-grotesk)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			/* Space Mono: exact amounts in ledgers and money inputs */
  			mono: ['var(--font-space-mono)', 'ui-monospace', 'monospace']
  		},
  		fontSize: {
  			'display-xl': ['56px', { lineHeight: '60px', letterSpacing: '-0.03em', fontWeight: '700' }],
  			'stat-xl': ['56px', { lineHeight: '56px', letterSpacing: '-0.03em', fontWeight: '500' }],
  			stat: ['40px', { lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: '500' }],
  			heading: ['24px', { lineHeight: '30px', letterSpacing: '-0.01em', fontWeight: '700' }],
  			title: ['18px', { lineHeight: '24px', fontWeight: '500' }],
  			button: ['15px', { lineHeight: '20px', fontWeight: '500' }],
  			body: ['15px', { lineHeight: '22px' }],
  			'body-sm': ['13px', { lineHeight: '18px' }],
  			label: ['13px', { lineHeight: '16px', fontWeight: '500' }],
  			caption: ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '500' }],
  			figure: ['14px', { lineHeight: '20px' }]
  		},
  		spacing: {
  			control: '48px',
  			'control-sm': '36px',
  			chip: '44px'
  		},
  		boxShadow: {
  			pop: '0 16px 40px -12px rgba(22,22,22,0.22)'
  		},
  		borderRadius: {
  			card: '28px',
  			shell: '40px',
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
