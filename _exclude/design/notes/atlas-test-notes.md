# Atlas: tests for the live build

Parked while designing because the artifact viewer couldn't reproduce them. Run in desktop Chrome, Firefox and Safari, iPhone Safari and Android Chrome, light and dark, with a cleared cache at least once.

## 1. The route on phones

The overlapping labels first seen on December 3, 2026 are gone: at 700px and below the vertical route replaces the wide network. Still to check on a real iPhone and Android phone, light and dark:
tap targets, page scrolling over the route, turning the phone with something selected, and long names (cut after two lines).

## 2. Node sizes as the data grows

`degSize()`: level base, plus 0.4 per link up to 30, then 0.07 each, at most +18 (about 116 links). The largest radius is about 26, plus 4 when selected.
The tightest level today leaves about 70 units between entries, so nothing touches. Recheck when a level holds many well-connected entries.

## 3. Names in crowded rows, at about 1400px wide

1. Select **Calcium Carbonate (CaCO3)**. After the zoom ends, about 20 of its 47 names show at about 16px. None in the same row touch.
2. Zoom in with +. More names appear each step: about 30 at 60%, all 47 by 140%. They shrink toward 12.5px by 90%.
3. Select **Crab Sticks**: 6 of 8 names. Fish Aquaculture, Artisanal Fishing and Commercial Fishing don't overlap.
4. Select **USA**: about 15 of 27 linked names.
5. Clear the cache, reload and select an entry before the fonts arrive. Names must not overlap once the real font shows.
6. Reset. Labels go back to normal.

If names overlap or leave big gaps, adjust the padding in `fitLabels()` (`textW(...)/2 + 5`) or the row check (`px*1.6`). If step 5 fails, call `render()` on `document.fonts.ready`.

## 4. Links into the page

`/datavis#node=comp_1`, `/datavis/#node=comp_1`, an unknown id (nothing selected, no error), `/datavis#browse`, and the link in the article "Glucosamine Sources and Impacts".

## 5. Whole site

VoiceOver and NVDA, keyboard only, 200% zoom, and reduced motion.
