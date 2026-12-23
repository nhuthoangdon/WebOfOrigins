# Panel

The card used for features, floating panels and grouped content: an `ink` outline, `radius-md` corners and `panel` ground. There are three variants:

- **default**: the everyday card (Insights card, article bodies).
- **inverse**: the strongest card on a page, used once per screen for the primary destination (Explore Data). It flips to `inverse-bg`; links, focus, outlines and the primary button inside switch to their inverse tokens automatically (in dark mode the panel is a cool off-white and its primary button is dark with lime text).
- **floating**: sits over the map or an illustration, with `radius-lg` and `shadow-float` (the hard 2px ink offset is the signature; no other shadows on the site).

Kicker (optional): a 22px stroke icon in `accent` plus a short noun phrase in `ink-muted` that says what kind of thing the card leads to ("Interactive map", "In-depth articles"). Don't repeat the button or the section name here: the button already names the destination ("Explore Data", "Read Insights"), so the card reads kind, then what it does, then where to go. The title then says what Web of Origins does to answer the section heading's question, led by an action ("Mapping materials and their origins", "Telling the full story, from all sides"). When cards sit side by side, write their titles to a similar length so they wrap at the same widths; don't force line breaks. Title in `heading-2`. Body, bullets and one action. Pair default and inverse cards side by side; don't stack two inverse panels.
