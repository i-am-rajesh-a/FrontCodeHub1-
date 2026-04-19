{
  "brand": {
    "name": "FrontForge (working name)",
    "attributes": [
      "developer-first",
      "focused",
      "trustworthy",
      "quietly competitive",
      "high-contrast",
      "fast"
    ],
    "visual_metaphor": "VS Code calm + CodeSandbox clarity + LeetCode gamification, with a subtle ‘terminal glow’ accent (teal/cyan) and warm ‘achievement’ accent (amber)."
  },
  "theme_strategy": {
    "default_mode": "dark",
    "rationale": "Coding sessions are long; dark reduces glare and matches IDE expectations. Keep surfaces charcoal (not pure black) for depth and readable borders. Provide a light mode later via the same tokens.",
    "gradient_policy": {
      "allowed": "Only as large, decorative section backgrounds (hero) or subtle overlays; never on reading-heavy panels.",
      "max_viewport_coverage": "<= 20%",
      "prohibited": [
        "blue-500 to purple-600",
        "purple-500 to pink-500",
        "green-500 to blue-500",
        "red to pink"
      ]
    }
  },
  "typography": {
    "font_pairing": {
      "display": {
        "name": "Space Grotesk",
        "fallback": "ui-sans-serif, system-ui",
        "usage": "Landing hero H1, page titles, leaderboard headings"
      },
      "body": {
        "name": "IBM Plex Sans",
        "fallback": "ui-sans-serif, system-ui",
        "usage": "UI labels, descriptions, tables"
      },
      "mono": {
        "name": "Source Code Pro",
        "fallback": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas",
        "usage": "Inline code, console output, test assertions"
      }
    },
    "google_fonts_import": {
      "instructions": "Add to /app/frontend/public/index.html <head>: <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"/> <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin/> <link href=\"https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=Source+Code+Pro:wght@400;500;600&display=swap\" rel=\"stylesheet\" />"
    },
    "type_scale_tailwind": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
      "h2": "text-base md:text-lg font-medium text-muted-foreground",
      "page_title": "text-2xl md:text-3xl font-semibold tracking-tight",
      "body": "text-sm md:text-base leading-relaxed",
      "small": "text-xs text-muted-foreground",
      "mono": "font-mono text-xs md:text-sm"
    }
  },
  "color_system": {
    "notes": [
      "No purple. Use teal/cyan as primary accent; amber as achievement/warning; red only for destructive/errors.",
      "Prefer charcoal surfaces with subtle borders; avoid heavy gradients on panels.",
      "Difficulty colors must remain: easy=green, medium=yellow, hard=red (use muted, accessible variants)."
    ],
    "design_tokens_css": {
      "instructions": "Update /app/frontend/src/index.css :root and .dark tokens to match below. Keep HSL format for shadcn compatibility.",
      "tokens": {
        "dark": {
          "--background": "222 18% 7%",
          "--foreground": "210 20% 96%",
          "--card": "222 18% 9%",
          "--card-foreground": "210 20% 96%",
          "--popover": "222 18% 9%",
          "--popover-foreground": "210 20% 96%",
          "--primary": "188 86% 45%",
          "--primary-foreground": "222 18% 10%",
          "--secondary": "222 14% 14%",
          "--secondary-foreground": "210 20% 96%",
          "--muted": "222 14% 14%",
          "--muted-foreground": "215 14% 70%",
          "--accent": "222 14% 14%",
          "--accent-foreground": "210 20% 96%",
          "--destructive": "0 72% 52%",
          "--destructive-foreground": "210 20% 98%",
          "--border": "222 12% 18%",
          "--input": "222 12% 18%",
          "--ring": "188 86% 45%",
          "--radius": "0.75rem",
          "--chart-1": "188 86% 45%",
          "--chart-2": "38 92% 55%",
          "--chart-3": "142 62% 42%",
          "--chart-4": "0 72% 52%",
          "--chart-5": "215 14% 70%"
        },
        "light_optional": {
          "--background": "210 40% 98%",
          "--foreground": "222 18% 12%",
          "--card": "0 0% 100%",
          "--card-foreground": "222 18% 12%",
          "--primary": "188 86% 35%",
          "--primary-foreground": "0 0% 100%",
          "--secondary": "210 30% 96%",
          "--secondary-foreground": "222 18% 12%",
          "--muted": "210 30% 96%",
          "--muted-foreground": "215 16% 40%",
          "--border": "214 20% 90%",
          "--ring": "188 86% 35%",
          "--radius": "0.75rem"
        }
      }
    },
    "semantic_status_colors": {
      "success": {
        "bg": "bg-emerald-500/15",
        "text": "text-emerald-300",
        "border": "border-emerald-500/25"
      },
      "warning": {
        "bg": "bg-amber-500/15",
        "text": "text-amber-300",
        "border": "border-amber-500/25"
      },
      "danger": {
        "bg": "bg-rose-500/15",
        "text": "text-rose-300",
        "border": "border-rose-500/25"
      },
      "info": {
        "bg": "bg-cyan-500/15",
        "text": "text-cyan-300",
        "border": "border-cyan-500/25"
      }
    },
    "difficulty_badges": {
      "easy": {
        "badge": "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25",
        "dot": "bg-emerald-400"
      },
      "medium": {
        "badge": "bg-amber-500/15 text-amber-300 border border-amber-500/25",
        "dot": "bg-amber-400"
      },
      "hard": {
        "badge": "bg-rose-500/15 text-rose-300 border border-rose-500/25",
        "dot": "bg-rose-400"
      }
    }
  },
  "layout_and_grid": {
    "app_shell": {
      "navbar_height": "h-14 md:h-16",
      "max_width": "max-w-7xl",
      "page_padding": "px-4 sm:px-6 lg:px-8",
      "section_spacing": "py-10 md:py-14",
      "card_radius": "rounded-xl",
      "panel_radius": "rounded-xl"
    },
    "workspace_split": {
      "desktop": "Use shadcn Resizable: left=Problem (markdown), middle=Editor tabs, right=Preview/Console/Tests stacked. Default 3 columns.",
      "mobile": "Stack: Problem -> Editor -> Preview -> Console -> Tests. Provide sticky Run/Submit bar at bottom.",
      "recommended_ratios": {
        "left_problem": "28%",
        "middle_editor": "44%",
        "right_preview": "28%"
      }
    }
  },
  "components": {
    "component_path": {
      "button": "/app/frontend/src/components/ui/button.jsx",
      "tabs": "/app/frontend/src/components/ui/tabs.jsx",
      "resizable": "/app/frontend/src/components/ui/resizable.jsx",
      "scroll_area": "/app/frontend/src/components/ui/scroll-area.jsx",
      "card": "/app/frontend/src/components/ui/card.jsx",
      "badge": "/app/frontend/src/components/ui/badge.jsx",
      "table": "/app/frontend/src/components/ui/table.jsx",
      "dialog": "/app/frontend/src/components/ui/dialog.jsx",
      "sheet": "/app/frontend/src/components/ui/sheet.jsx",
      "dropdown_menu": "/app/frontend/src/components/ui/dropdown-menu.jsx",
      "command": "/app/frontend/src/components/ui/command.jsx",
      "input": "/app/frontend/src/components/ui/input.jsx",
      "textarea": "/app/frontend/src/components/ui/textarea.jsx",
      "separator": "/app/frontend/src/components/ui/separator.jsx",
      "tooltip": "/app/frontend/src/components/ui/tooltip.jsx",
      "sonner_toast": "/app/frontend/src/components/ui/sonner.jsx",
      "skeleton": "/app/frontend/src/components/ui/skeleton.jsx",
      "avatar": "/app/frontend/src/components/ui/avatar.jsx",
      "progress": "/app/frontend/src/components/ui/progress.jsx",
      "calendar": "/app/frontend/src/components/ui/calendar.jsx",
      "pagination": "/app/frontend/src/components/ui/pagination.jsx"
    },
    "buttons": {
      "shape_and_motion": {
        "radius": "rounded-lg (token radius 12px)",
        "hover": "hover:bg-primary/90 for primary; hover:bg-accent for secondary; hover:border-border/70 for outline",
        "press": "active:scale-[0.98]",
        "transition": "transition-colors duration-150 (never transition-all)",
        "focus": "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      },
      "primary_cta": {
        "class": "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
        "use_for": ["Run Tests", "Submit", "Start Practicing"]
      },
      "secondary": {
        "class": "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        "use_for": ["Reset", "Open in new tab", "View solution (if any)"]
      },
      "ghost": {
        "class": "hover:bg-accent hover:text-accent-foreground",
        "use_for": ["Navbar icon buttons", "Tab overflow"]
      }
    },
    "problem_cards": {
      "layout": "Card with top row: title + difficulty badge; middle: tags chips; bottom: stats (acceptance, attempts) + CTA.",
      "classes": {
        "card": "rounded-xl border bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60",
        "hover": "hover:border-border/80 hover:bg-card transition-colors duration-150",
        "title": "font-semibold tracking-tight",
        "tags": "text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground"
      },
      "data_testids": {
        "card": "problem-card",
        "open_button": "problem-card-open-button",
        "difficulty_badge": "problem-card-difficulty-badge"
      }
    },
    "filters_and_search": {
      "search": "Use Input with left icon; add Command (⌘K) palette for quick problem jump.",
      "chips": "Use ToggleGroup for difficulty/tags; selected state uses bg-primary/15 text-primary border-primary/25.",
      "data_testids": {
        "search_input": "problems-search-input",
        "difficulty_filter": "problems-difficulty-filter",
        "tag_filter": "problems-tag-filter",
        "command_palette_trigger": "command-palette-trigger"
      }
    },
    "workspace_panels": {
      "problem_description": {
        "container": "ScrollArea inside Card; markdown typography uses prose prose-invert max-w-none",
        "header": "Sticky header with title + meta (difficulty, points)"
      },
      "editor": {
        "tabs": "Tabs: HTML/CSS/JS; active tab underline uses ring color; include file icon.",
        "monaco_theme": "Use a custom Monaco theme aligned to tokens: background #0b1220-ish, selection teal, errors rose.",
        "data_testids": {
          "editor-tabs": "workspace-editor-tabs",
          "editor-html": "workspace-editor-html",
          "editor-css": "workspace-editor-css",
          "editor-js": "workspace-editor-js"
        }
      },
      "preview": {
        "iframe": "AspectRatio or fixed container; show loading skeleton on run.",
        "toolbar": "Top bar with URL-like pill + refresh + open external.",
        "data_testids": {
          "preview-iframe": "workspace-preview-iframe",
          "preview-refresh": "workspace-preview-refresh-button"
        }
      },
      "console": {
        "style": "Terminal-like: mono font, line items with left severity dot; allow filter toggles.",
        "severity_colors": {
          "log": "text-slate-200",
          "warn": "text-amber-300",
          "error": "text-rose-300"
        },
        "data_testids": {
          "console-panel": "workspace-console-panel",
          "console-clear": "workspace-console-clear-button"
        }
      },
      "tests": {
        "style": "Accordion list of assertions; pass shows emerald dot, fail shows rose dot; include duration.",
        "data_testids": {
          "tests-panel": "workspace-tests-panel",
          "run-tests": "workspace-run-tests-button",
          "submit": "workspace-submit-button"
        }
      }
    },
    "leaderboard": {
      "table": "Use Table with sticky header; row hover highlight; top 3 ranks get subtle glow border (not gradient).",
      "row_classes": "hover:bg-muted/40 transition-colors duration-150",
      "data_testids": {
        "leaderboard-table": "leaderboard-table",
        "leaderboard-row": "leaderboard-row"
      }
    },
    "profile": {
      "stats": "Use Card grid: points, streak, solved, accuracy. Add Progress for level.",
      "badges": "Grid of Badge-like tiles with tooltip; locked badges are muted with dashed border.",
      "timeline": "Use Calendar for activity heatmap-lite (or later replace with custom grid).",
      "data_testids": {
        "profile-stats": "profile-stats",
        "profile-badges": "profile-badges-grid"
      }
    },
    "auth": {
      "layout": "Split-screen on desktop: left brand panel with subtle noise + code snippet; right auth card. On mobile: single column.",
      "form": "Use shadcn Form + Input; show inline errors; password reveal toggle.",
      "data_testids": {
        "login-email": "login-email-input",
        "login-password": "login-password-input",
        "login-submit": "login-submit-button",
        "register-submit": "register-submit-button"
      }
    }
  },
  "motion_and_microinteractions": {
    "library": {
      "recommended": "framer-motion",
      "install": "npm i framer-motion",
      "usage": "Use for panel entrance (opacity+translateY 8px), hover lift on cards (translateY -2px), and subtle tab indicator motion. Respect prefers-reduced-motion."
    },
    "principles": [
      "Fast UI: 150–200ms for hover/focus color transitions",
      "No layout jank: animate opacity/transform only",
      "Resizable panels should show a thin active handle glow (ring color) while dragging",
      "Run Tests triggers: button becomes loading, tests panel auto-scrolls to first failure"
    ],
    "tailwind_snippets": {
      "card_hover": "transition-colors duration-150 hover:bg-card hover:border-border/80",
      "cta_press": "active:scale-[0.98]",
      "focus_ring": "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    }
  },
  "textures_and_backgrounds": {
    "noise_overlay_css": {
      "instructions": "Add a pseudo-element on body or main app shell for subtle noise (opacity 0.04–0.06).",
      "css": "body::before { content: ''; position: fixed; inset: 0; pointer-events: none; background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"120\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.8\" numOctaves=\"3\" stitchTiles=\"stitch\"/></filter><rect width=\"120\" height=\"120\" filter=\"url(%23n)\" opacity=\"0.35\"/></svg>'); opacity: 0.05; mix-blend-mode: overlay; }"
    },
    "hero_accent": {
      "allowed_gradient": "background: radial-gradient(900px circle at 20% 10%, rgba(34,211,238,0.18), transparent 55%), radial-gradient(700px circle at 80% 20%, rgba(251,191,36,0.14), transparent 55%);",
      "note": "This stays decorative and under 20% perceived coverage; keep content areas solid."
    }
  },
  "data_testid_rules": {
    "convention": "kebab-case describing role, not appearance",
    "must_apply_to": [
      "buttons",
      "links",
      "inputs",
      "menus",
      "tabs",
      "critical info text (points, streak, rank)",
      "error banners",
      "empty states"
    ],
    "examples": [
      "data-testid=\"workspace-run-tests-button\"",
      "data-testid=\"problems-search-input\"",
      "data-testid=\"leaderboard-table\"",
      "data-testid=\"profile-points-value\""
    ]
  },
  "image_urls": {
    "background_textures": [
      {
        "category": "subtle-grain",
        "description": "Optional background texture for landing/auth brand panel (use very low opacity).",
        "url": "https://images.pexels.com/photos/5912576/pexels-photo-5912576.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      },
      {
        "category": "dark-texture",
        "description": "Alternative dark texture for hero overlay (avoid making it busy).",
        "url": "https://images.pexels.com/photos/7599717/pexels-photo-7599717.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      }
    ],
    "landing_hero": [
      {
        "category": "developer-workspace",
        "description": "Hero side image (use as blurred/zoomed background behind a glass card).",
        "url": "https://images.pexels.com/photos/8372810/pexels-photo-8372810.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      }
    ],
    "accent_gradients": [
      {
        "category": "warm-amber",
        "description": "Decorative blob for achievements section (keep small).",
        "url": "https://images.unsplash.com/photo-1617691184585-02f38a994d85?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      }
    ]
  },
  "extra_libraries": {
    "markdown": {
      "recommendation": "react-markdown + remark-gfm",
      "install": "npm i react-markdown remark-gfm",
      "rendering_guideline": "Wrap markdown in <div className=\"prose prose-invert max-w-none prose-pre:bg-muted/40 prose-pre:border prose-pre:border-border\">..."
    },
    "charts_optional": {
      "recommendation": "recharts",
      "install": "npm i recharts",
      "use_cases": ["profile progress", "submission trends"],
      "empty_state": "Show Skeleton + muted label; never show empty chart axes"
    }
  },
  "instructions_to_main_agent": {
    "global_css": [
      "Remove centered App-header defaults from App.css; do not center the entire app container.",
      "Set body font-family to IBM Plex Sans; headings use Space Grotesk via utility classes or CSS.",
      "Implement noise overlay pseudo-element (low opacity) for premium feel.",
      "Adopt dark mode by default: add className=\"dark\" on <html> or root wrapper."
    ],
    "workspace": [
      "Use shadcn Resizable for 3-pane desktop workspace; persist sizes in localStorage.",
      "Use Tabs for HTML/CSS/JS; ensure each tab trigger has data-testid.",
      "Preview iframe must be sandboxed; show toolbar and loading skeleton.",
      "Console + Tests should be ScrollArea with sticky headers and clear actions."
    ],
    "gamification": [
      "Badges should feel ‘earned’: use muted metallic borders (slate) and amber highlights only for unlocked.",
      "Streak indicator: small flame-like amber dot + text; avoid childish illustrations."
    ],
    "testing": [
      "Add data-testid to all interactive elements and key values.",
      "Prefer stable ids like workspace-run-tests-button, not based on CSS class names."
    ],
    "js_files_note": "All components are .jsx; keep guidelines and examples in React .js/.jsx (no .tsx)."
  }
}

<General UI UX Design Guidelines>  
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.
</General UI UX Design Guidelines>
