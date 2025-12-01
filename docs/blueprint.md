# **App Name**: BillSplitter Pro

## Core Features:

- People Management: Add and remove people from the bill.
- Menu Item Management: Add, search, and select menu items from different restaurants.
- Order Assignment: Assign menu items to each person via drag/drop or select.
- Cost Calculation: Calculate the bill split, including tax, discount, shipping, and other costs.
- Summary Generation: Generate a summary table with costs per person and rounding adjustments.
- Shareable Bill: Create a shareable link with a read-only view of the bill, export to CSV, and provide print-friendly CSS.
- Data Persistence: Store guest data in localStorage, provide placeholder Firebase integration for logged-in users. Actual Firebase integration is optional

## Style Guidelines:

- Background color: Off-white (#FAFAFA) for a soft, warm look, leveraging Chakra UI's color palette.
- Primary color: Soft green (#A8D07F) for card borders and accents, using Chakra UI's green shades.
- accentColor: Warm yellow (#F0E68C) for active radio selections and highlights, integrated with Chakra UI's yellow options.
- actionButtons: Red/Pink (#FF69B4) for Delete actions, Blue (#4682B4) for Export, Orange (#FFA500) for Create actions, styled with Chakra UI's button variants.
- font: 'PT Sans', a modern and warm sans-serif, for body and headings, applied using Chakra UI's typography system.
- helperText: smaller font size for descriptions like '1 item = 1 porsi', implemented with Chakra UI's text styling.
- mobileFirst: Collapsible panels on mobile, 3-column layout on desktop, achieved with Chakra UI's responsive layout components.
- cards: Rounded corners (10-12px), subtle shadows, roomy inner padding, created using Chakra UI's Box and Card components.
- spacing: Generous vertical spacing between panels; left column narrow, center wide, right panel moderate width, managed with Chakra UI's spacing and grid system.