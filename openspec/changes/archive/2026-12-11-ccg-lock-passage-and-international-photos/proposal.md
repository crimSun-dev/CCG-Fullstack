## Why

On 10 December 2026, after the C-Suite golf passage went live, the owner asked for two things on the CCG site:

1. **A CCG animation built from the logo** that feels "very high end, executive, and international", made with `/impeccable animate` and finished with `/impeccable polish`.
2. **"Swap out/crop out any Korean vibe photos with a more global/international/neutral yet executive photo. For now."** CCG presents itself as an international coaching group, and three photographs on its own pages read as Seoul street snapshots: Korean shop signs, a Korean-text billboard, and a group making the Korean finger-heart gesture.

**Owner's answers, confirmed in planning on 10 Dec 2026:**
- The animation is a **passage between CCG pages**, built from the emblem, in the manner of the C-Suite's passage. The home page's 3D assembly film stays as it is.
- The photographs in scope are **only CCG's three Seoul street photographs**: `c0025`, `c0078` and `s0102`. The C-Suite golf-course views, with their "Course photographs: Korea" note, are not part of this change.
- The replacements come from **the site's own real photographs**, cropped where the signage can be cut away and otherwise swapped for a neutral, executive frame from the supplied set. The real-photographs-only rule holds. Nothing is generated and no stock is bought.

## What Changes

**The lock: a passage between CCG pages**
- Following a link from one public CCG page to another in the same tab closes the page below the header. While the next page loads behind it, the passage shows a black ground with the emblem drawn as the logo deck draws it: the construction hairlines at the mark's exact radii, the two blue Cs turned apart from their resting angle, and the pale center. Under the emblem, the next page is named in the site's type: "Philosophy", "Why coaching", "Programs", "The coach", "Team", "Locations", "Contact", or "Home".
- As the passage opens, the two Cs turn through the logo's 45 degree opening and **lock**, the logo deck's own peak, and the next page opens out of the emblem's center. The page's own opening, such as its photograph opening through the mark, plays as the passage clears.
- The passage is complete the moment it is shown, with nothing inside it animating in, so an opening that starts at any moment never cuts an entrance short (as learned in the C-Suite passage, design decision 5 there).
- **Restrained and measured:** no flare, no glow, no bounce. The ground is black, the Cs are blue, there is one pale-blue center, and the type is hairline-quiet. Only `transform` and `opacity` move (DESIGN.md, "How motion is drawn").
- The pages it plays between are Home, Philosophy, Why coaching, Programs and each program's page, The coach, Team, Locations, Contact and Privacy.
- No passage for:
  - the sign-in and account pages (`/login`, `/register`, `/account`, password reset, `/admin`), which are Operate pages;
  - the C-Suite section, which has its own passage and arrival;
  - staff and lab pages;
  - links that open a new tab, modified clicks, downloads, and links to the page already shown.
- Back and Forward are plain navigations. A link that redirects (for example a member link that lands on sign-in) still opens the passage onto wherever the visitor lands.
- With reduced motion it is a short dim that lifts, with no picture and nothing moving across the screen. Without JavaScript every link is a plain navigation.

**International photographs in place of the Seoul street photographs**
- `c0025`, four colleagues on a Seoul street. Today it opens `/contact` and is the "Get in touch" panel on every page that ends with it. It is replaced in both places, by a crop below the shop signs if the faces and an executive composition survive, otherwise by a neutral frame from the supplied set. **This reverses the owner's choice of 7 Dec 2026** (archived change `ccg-vision-type-only-and-contact-photo`).
- `c0078`, eight people on a Seoul street at night. It is the second photograph of `/philosophy`'s opening. It is swapped, because a crop cannot remove the finger-heart gesture.
- `s0102`, four men on a Seoul plaza under a Korean-text billboard. It is the photograph behind `/philosophy`'s Values section. It is cropped clear of the billboard if the towers and people survive, otherwise swapped.
- Captions and alt text that say "Seoul" for these photographs follow the new pictures. Places that name Seoul as fact stay: the Locations page (Seoul is an office), its plaza photograph `s0103` (no Korean text in it), the site description, and testimonials.
- The owner's brief (`photo-brief.json`, and the folders under `Assets/Updated Format/CCG`) records the change. The replaced Seoul photographs move to `Removed Parts`, with the owner's request as the reason.

### Not in this change
- The home page's 3D assembly film, the living-field openings themselves, and every other photograph and section.
- The C-Suite section: its passage, its golf-course views and their "Korea" note.
- The Operate pages' look.
- Copy, other than the descriptions of the replaced photographs.

## Capabilities

### New Capabilities
- `ccg-public-site`: the passage between CCG pages, and the rule that CCG's own pages show no photograph with Korean signage or gestures. The capability has no main spec yet (its requirements are still in open changes), so both are ADDED here.

### Modified Capabilities
- None in `openspec/specs/`. The open change `reduce-ccg-photo-rotation` holds "Every closing panel shows the same photograph", which names "the four people" in `c0025`. Its wording is edited in that change ("the people in it"), not by a delta here, because that requirement is not in a main spec yet.
- `stabilize-motion-across-browsers-and-devices` holds "A navigation shows the new page at once", which the passage keeps: the new page is at its top when it is uncovered. Nothing there is edited.

## Impact

- **Code:**
  - New: `web/src/components/CcgPassage.tsx`, a client component in the CCG layout modelled on `CSuiteGate.tsx`. It uses its own `html[data-pass]` phase attribute, so it never meets the C-Suite's `data-gate`.
  - New styles: a "the passage" section in `web/src/styles/site.css`.
  - New: `web/src/lib/ccg-nav.ts`, the nav list and its current-page rule shared with `SiteNav.tsx`, as was done for the C-Suite nav.
  - The home film and the living fields hold their start while the passage is closing or shut, as the C-Suite entrances do.
- **Photographs:** `web/src/content/photos.ts`, `closeups.ts`, `closeup-crops.json`, `frame-crops.json`, `photo-brief.json`, `photos-held-back.json`, the published files under `public/photos` and `public/closeups` (rebuilt with `scripts/build-photos.py`), and the supplied folders under `Assets/Updated Format/CCG` (untracked).
- **Tests:**
  - New e2e tests for the passage.
  - `photo-brief.test.ts` and the living-photos and framing-contrast tests follow the new frames.
  - `motion-lint` and the compositor probe keep their limits.
- **Docs:** `web/DESIGN.md` (Motion; Photography) and `web/PRODUCT.md`.
- **Workflow:**
  - The motion is built with `/impeccable animate` and reviewed with `impeccable-motion-reviewer`, then finished with `/impeccable polish`.
  - The build, Playwright and motion captures run on the NTFS copy, because `G:` is exFAT.
  - The owner sees the photo candidates before they are built, and the captures before the push. Pushing to `main-clean` deploys.

**Go-ahead (11 Dec 2026):** the owner said "push", with the review folder `CRIMSUN_POOL/ccg-lock-passage-review/` ready. At that moment the full Playwright suite was 278 of 513 tests in, with no failure; its result is recorded in tasks 5.1.
