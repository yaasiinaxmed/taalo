# Exhibit guide

- Edit the bilingual descriptions and optional reference, map and photo links in [`data.js`](../data.js). Missing pins and photo guides open clearly labelled searches. Those results may change.
- The carousel in [`main.js`](../main.js) includes real photographs for all six monuments and locally rendered views for every exhibit. Additional photo files can be added in `public` and included in the references array.
- To replace a procedural monument, put its GLB in `public/models` and replace the corresponding null in `scans` in [`sculpture.js`](../sculpture.js) with a path such as `/models/daljirka.glb`. Use metres with Y up, ground at zero and the front facing positive Z. Adjust the corresponding height in [`main.js`](../main.js) to match. The initial thumbnails stay procedural. Failed loads leave the procedural model in place.

## Daljirka Daahsoon

The obelisk is 18.6 scene metres high. Edit `daljirkaHeight` in [`landmarks.js`](../landmarks.js) to update the shaft, camera and label together. The plinth, flags and tiled approach keep their own dimensions.

## District

The building and gate in [`presidency.js`](../presidency.js) interpret the supplied exterior photographs. The residence sits 120 scene metres from the plaza centre. [`district.js`](../district.js) sets the offsets for the street, gate and residence. All measurements are exhibition design choices.

## Dhagaxtuur

The supplied square view opens first. Select the figure button for a close-up or use the gallery to see the column, inscription wall, night lighting and ceremonial approach. Leaving the night photograph restores the previous lighting setting unless a visitor changes it. The figure in `dhagaxtuur.js` uses the 640 × 640 close-up for its contours and bronze colours. The white wrap, hidden surfaces and architectural dimensions are reconstructed.

## Axmed Gurey

The first supplied photograph provides the horse and rider profile and the colours used by `axmed.js`. The second shows the stone pedestal and the upright sword and shield. Selecting that photo changes the pose. Use the rider button to inspect either pose up close. Depth and the hidden sides of the monument are approximations.

## Sayidka

The first three Sayidka references are the supplied photographs. The first provides the facade relief, and the third supplies the horse and rider’s front-facing colours. The geometry in `sayidka.js` approximates the unseen sides and depth. Select the third image or use the rider button to inspect the sculpture. The fourth image is the archival photograph credited below.

## SYL

The default SYL model follows the supplied view of the marble facade and stairs. Select the founders’ image or the founders button to zoom in. The third and fourth photos show the gated and red-carpet versions. The original 619 × 664 founders image is used on the wall in all three versions.

The reader in `syl.js` uses vertex colours sampled from the supplied photograph. Keep its original dimensions and framing when adding gallery photos.

## Xaawo Taako

The exhibit opens on the entire monument. Select **Salka** (Pedestal) for the raised name and brass panels, then **Jaranjarada** (Stairs) for the rear flight. **Jidka** (Walkway) shows the paved approach and lamps. The pedestal controls move the camera independently of the gallery. Design screenshots are excluded from the site. Select **Wajiga** (View face) to compare the bronze face with the supplied illustrated portrait. Select **Taallada oo dhan** (Full monument) to see the pedestal and approach. The gallery labels the portrait separately from the photographs.

`xaawo.js` models the raised torch, hands, draped robe and arrow. `xaawo-head.js` uses the portrait for the facial contours, expression, headscarf and earrings. Depth and hidden surfaces are artistic estimates. Both modules use coordinates measured in the original images, so preserve their dimensions and framing. The procedural pedestal and garden path in `xaawo-pedestal.js` follow the supplied views of [SomaliArchitecture’s model](https://sketchfab.com/3d-models/xaawo-taako-3f38698a24c642b4a4b31acbd8da0e06) and the site photographs. The stone colours follow the cream finish in the garden and side photographs.

## Photography and reading

- The first two Daljirka photographs and all eleven Xaawo Taako references were supplied for this project.

- [Daljirka photo guide](https://mogadishuairport.com/en/explore/daljirka-dahsoon) credits AMISOM Public Information, CC0.
- [Sayidka photograph](https://commons.wikimedia.org/wiki/File:Sayyid_Mohammed_Abdullah_Hassan.jpeg) is a public-domain scan of a Somali government pamphlet on Wikimedia Commons.
- [Horn Heritage](https://www.hornheritage.org/mogadishus-vanishing-heritage/) documents Mogadishu's heritage.
- [Africa’s First Democrats](https://dhaxalreeb.org.so/wp-content/uploads/2021/04/Africas-First-Democrats-Somalias-Aden-A.-Osman-and-Abdirazak-H.-Hussen-by-Abdi-Ismail-Samatar.pdf#page=59) describes the thirteen founders of the Somali Youth Club.
- [Ahmad Ibn Ibrahim Al-Ghazi](https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/ahmad-ibn-ibrahim-al-ghazi-1506-1543) gives background on the imam and Adal.
