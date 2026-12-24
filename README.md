# Three Favorites

Open [index.html](index.html) in a browser with JavaScript enabled. Keep the files and assets folder together. No server, package installation, or internet connection is required.

Enter one household per row, using commas between names. Give solo players their own rows. Use unique display names, adding a last initial if needed. The sample group lets you rehearse before entering the real names.

Start the draw, share the tab, and use the draw button or press Enter while it has focus. Each giver draws all three names before the next person takes a turn. Previous person lets you review completed turns without changing the matches. The full list is available after the last turn.

The live tally updates as each name is revealed. **By giver** shows the latest turn first, including partial turns. **By recipient** lists everyone alphabetically with their gift count and who drew them. Reviewing an earlier turn keeps the running totals intact.

The host's browser holds all matches. The site uses session storage to resume after a refresh where available. Keep the tab open through the exchange. The site sends no names to a server.

## Holiday controls

The half-filled circle switches between cream and evergreen. The page follows the device appearance until you choose one, then remembers it in this browser when storage is available.

The snowflake button toggles festive animations. Snow falls and the lights cycle from left to right. Each newly drawn gift opens with a burst of stars, and the final reveal launches confetti. Reviewing a turn or refreshing the page won’t replay the celebration. With reduced motion enabled, the names appear immediately without the gift effects or confetti, and snow and lights start off.

Open **Music** and choose a carol. Select it again to pause or resume. **Done** closes the controls while music continues. The playlist cycles automatically unless **Repeat selected carol** is checked. Music starts off on each page load.

The browser synthesizes instrumental bell arrangements locally using Web Audio. The public-domain source tunes are STILLE NACHT from [Gospel Carols, 1905, p. 27](https://hymnary.org/text/silent_night_hallowed_night_silence_now_), ANTIOCH from [Common Service Book, 1917, no. 34](https://hymnary.org/hymn/LHTC1918/34), and ADESTE FIDELES from [the same book, no. 21](https://hymnary.org/hymn/LHTC1918/21). The adaptations use simplified rhythms, transposition and broken chords. There are no external recordings.

## Matching

The draw uses a randomized bipartite matching. Each player has three spots on each side, one edge per eligible pair, and no edges within a household. A search can reassign earlier matches to free a recipient slot. Play only starts once all spots are filled. The giving order is shuffled separately. This randomizes the outcome without guaranteeing equal probability for every possible complete matching.

Run `node --test` with a recent Node.js installation to check the rules, appearance contrast and audio rendering.

## Search and sharing

Share [the homepage](https://draw-names.phitechsolutions.com/) to show the public gift exchange card. All metadata is in the initial HTML. The card never includes participant names or results. If the primary domain changes, update the absolute URLs in `index.html`, `robots.txt`, and `sitemap.xml` together.

## Artwork

The built-in image generator produced both PNG illustrations and the social card. The following are the generation prompts.

### [assets/three-favorites.jpg](assets/three-favorites.jpg)

> Use case: ads-marketing. Make the final share card for the Christmas gift exchange web app. Landscape 1.91:1 wide, 1200 by 630 aspect ratio, edge to edge. Use the supplied white elephant with gifts as the mascot, and match the supplied pine green Christmas village background and illustrated style. Balanced vintage storybook gouache holiday postcard. Giant, bold elegant, perfectly readable warm ivory Georgia-style serif lettering stacked on the left half. First line "Three" and second line "Favorites" with two gold four point glints flanking Three. Below the two lines a smaller gold letterspaced uppercase sans serif caption "GIFT EXCHANGE" with short thin gold rules either side. On the right half a large cheerful white baby elephant in a red Santa hat and scarf sitting among colorful gift boxes, preserve the face, the trunk curled up and all the warmth and texture of the reference. Delicate snow dots and a few stars, tiny forest and cottages at the bottom, one strand of little glowing holiday fairy lights across the very top. Important elements comfortably inside 8% margins. Strong contrast and legibility when viewed as a small thumbnail. No other text, watermarks, borders, logos, buttons, UI or URL.

### [assets/elephant.png](assets/elephant.png)

> Use case: illustration-story. Create a single transparent PNG foreground spot illustration asset for a holiday website. WIDE landscape aspect ratio 3:2. An extremely charming little snow-white elephant wearing a floppy vibrant cranberry red Santa hat with ivory pompom and red striped knitted scarf, sitting happily amongst a spread of several beautifully wrapped vintage Christmas gifts. Elephant is the centerpiece, facing slightly right, big rounded ears with soft peach pink interiors, tiny black dot eyes, warm rosy cheeks and smile, trunk curled up toward the right. Its body is bright off-white with powder blue shadows, big feet with little toes. Playful and stylish, sophisticated midcentury Christmas children's book illustration. Rich opaque gouache flat color shapes with grainy dry brush shading and fine hand painted details. Around the feet left and right are a few different sized wrapped boxes with gorgeous ribbon bows, some holly sprigs and pine, red with cream dots, emerald with gold ribbon, mustard yellow and cream stripes. A few little golden four-point star sparkles. Designed to go on a DARK evergreen background. Balanced compact silhouette, centered, full subject fills the image, all edges inside frame. No floor, NO backdrop, genuine transparent background. No letters or text. No outlines or white stroke around artwork. No realism or 3D.

### [assets/village.png](assets/village.png)

> Use case: illustration-story. Generate a beautiful WIDE landscape 16:10 background for a Christmas website, full bleed, edge to edge. A deep rich dark evergreen pine green night sky fills almost the ENTIRE frame. Art directed midcentury Scandinavian Christmas storybook illustration in matte gouache with subtle fine screenprinted grain texture. Flat graphic shapes, stylish and cozy. The center 80% must be quiet plain dark green negative space for overlaying a UI later. Very sparse scattered tiny snow dots and a few tiny golden 4-point twinkle stars. Across the very top margin ONLY, from left edge to right edge a single thin dark wire swoops in three shallow scallops of festive glowing fairy lights, little warm golden yellow elongated bulbs with soft warm halos, hanging at the TOP 7% of the image. In the extreme bottom left and bottom right corners miniature winter scenes of a quiet snowy forest village. Stylized snow frosted pine trees of varying heights rise up the extreme outer edges framing the scene, a tiny red chalet with golden glowing windows in each lower corner tucked amid the pines, layered dark teal forest silhouettes receding. Rolling cream colored snowdrifts connect across the extreme BOTTOM edge as a narrow decorative border that dips very low in center. Keep the winter village tiny (bottom 12% only), trees in corners up to 30% tall. Majority of image must remain deep rich forest green. No horizon through the middle. No text, no lettering, no people, no animals, no logos, no UI, no moon.
