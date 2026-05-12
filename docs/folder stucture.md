C:\USERS\RJ\DOWNLOADS\HERMES\PROJECT\WORKOUT DNA
│   ARCHITECTURE.md
│   DATABASE_SCHEMA.sql
│   PRD.MD
│   SPEC.md
│   TASKS.md
│
├───docs
│       authentication-flow.md
│       equipment-api.md
│       folder stucture.md
│       profile-api.md
│       progression-api.md
│       what_i_impletend.md
│       workout-data-model.md
│       workout-generation-prompts.md
│
├───frontend
│   │   .gitignore
│   │   .prettierignore
│   │   .prettierrc
│   │   bun.lock
│   │   components.json
│   │   eslint.config.js
│   │   package.json
│   │   TASKS.md
│   │   tsconfig.json
│   │   vite.config.ts
│   │   wrangler.jsonc
│   │
│   └───src
│       │   router.tsx
│       │   routeTree.gen.ts
│       │   server.ts
│       │   start.ts
│       │   styles.css
│       │
│       ├───components
│       │   │   Header.tsx
│       │   │
│       │   └───ui
│       │           accordion.tsx
│       │           alert-dialog.tsx
│       │           alert.tsx
│       │           aspect-ratio.tsx
│       │           avatar.tsx
│       │           badge.tsx
│       │           breadcrumb.tsx
│       │           button.tsx
│       │           calendar.tsx
│       │           card.tsx
│       │           carousel.tsx
│       │           chart.tsx
│       │           checkbox.tsx
│       │           collapsible.tsx
│       │           command.tsx
│       │           context-menu.tsx
│       │           dialog.tsx
│       │           drawer.tsx
│       │           dropdown-menu.tsx
│       │           form.tsx
│       │           hover-card.tsx
│       │           input-otp.tsx
│       │           input.tsx
│       │           label.tsx
│       │           menubar.tsx
│       │           navigation-menu.tsx
│       │           pagination.tsx
│       │           popover.tsx
│       │           progress.tsx
│       │           radio-group.tsx
│       │           resizable.tsx
│       │           scroll-area.tsx
│       │           select.tsx
│       │           separator.tsx
│       │           sheet.tsx
│       │           sidebar.tsx
│       │           skeleton.tsx
│       │           slider.tsx
│       │           sonner.tsx
│       │           switch.tsx
│       │           table.tsx
│       │           tabs.tsx
│       │           textarea.tsx
│       │           toggle-group.tsx
│       │           toggle.tsx
│       │           tooltip.tsx
│       │
│       ├───hooks
│       │       use-mobile.tsx
│       │
│       ├───lib
│       │       error-capture.ts
│       │       error-page.ts
│       │       store.ts
│       │       utils.ts
│       │       workout-generator.ts
│       │
│       └───routes
│               dashboard.tsx
│               equipment.tsx
│               index.tsx
│               onboarding.tsx
│               progress.tsx
│               workout.tsx
│               __root.tsx
│
├───backend
│   │   .env.example
│   │   package.json
│   │   tsconfig.json
│   │
│   ├───prisma
│   │   │   schema.prisma
│   │   │
│   │   └───migrations
│   │       └───20260510000000_initial_schema
│   │           └───migration.sql
│   │
│   └───src
│       │   server.ts
│       │
│       ├───db
│       │   ├── prisma.ts
│       │   └── user-context.ts
│       │
│       ├───auth
│       │   ├── auth-context.ts
│       │   └── require-auth.ts
│       │
│       ├───profile
│       │   ├── profile.routes.ts
│       │   ├── profile.service.ts
│       │   └── profile.schemas.ts
│       │
│       ├───equipment
│       │   ├── equipment.routes.ts
│       │   ├── equipment.service.ts
│       │   └── equipment.schemas.ts
│       │
│       ├───progress
│       │   ├── progress.routes.ts
│       │   ├── progress.service.ts
│       │   └── progress.schemas.ts
│       │
│       └───types
│           └───express.d.ts
│
└───roles
        ai-ml-engineer.md
        backend.md
        devops-engineer.md
        frontend.md
        qa-engineer.md
        tech-lead.md