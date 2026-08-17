# Closette

Closette is a hands-free spatial wardrobe organizer for Specs, built in Lens Studio. It helps a wearer catalog garments, find where clothing is stored, assemble persistent outfits, and plan those outfits across Monday through Sunday without stepping out of the spatial experience.

## Core features

- Garment capture and cataloging with a privacy-forward countdown and metadata review.
- Gemini-assisted recognition of garment color, category, pattern, and seasonal tags, with a clearly labeled Preview fallback.
- Voice search across wardrobe metadata and spatial highlighting of saved closet zones.
- A ten-piece demonstration wardrobe: the original three garments plus seven imported garment textures.
- Outfit building, named saved outfits, reopening and updating, and persistent deletion.
- A persistent Monday–Sunday outfit planner with assign, open, move, and clear commands.
- UIKit-based spatial panels with button fallbacks for accessible Preview judging.

## Organize theme

Closette treats getting dressed as an organization problem that spans both physical space and time. Closet-zone labels organize where garments live; searchable metadata organizes what they are; saved outfits organize compatible pieces; and the weekly planner organizes when each outfit will be worn.

## How CLAD was used

CLAD helped inspect and iterate on the existing Lens Studio project, extend the catalog and persistent storage model, preserve legacy voice intents, implement saved outfits and the weekly planner, wire imported assets into the scene, compile the Lens, and author deterministic LEAF coverage. The complete, honest workflow record is in `Submission/CLAD_PROMPT_LOG.txt`.

## Project information

- Platform: Specs / Spectacles target
- Authoring environment: Lens Studio 5.23.1
- Scripts: TypeScript (ES2021)
- UI: SpectaclesUIKit and SpectaclesInteractionKit
- Validation: Lens Studio TypeScript compilation plus targeted Preview/LEAF work documented in `Submission/SUBMISSION_CHECKLIST.md`
- Persistent catalog key: `closette.catalog.v1`

Open `[clad] organize.esproj` in Lens Studio to work with the project. Camera capture, live ASR, Gemini recognition, hand interaction, and real-world zone placement should be verified on physical Specs before submission.

## Demo video

Share URL: **TODO — add the real public demo video URL after recording and upload.**

The 60–90 second recording plan is in `Submission/DEMO_VIDEO_SCRIPT.md`.
