// Bottom edge of the opaque foundation, measured in the source PNG.
// Transparent padding below this edge must never lift a building off its road.
export const VENUE_BASELINES={
 'choka-bleu':965,
 'le-qg':840,
 etiquette:1078,
 archive:712,
 'toiles-noires-facade':881,
};

export function alignVenueSprite(sprite){
 const baseline=VENUE_BASELINES[sprite.texture.key];
 if(baseline!==undefined)sprite.setOrigin(.5,baseline/sprite.texture.getSourceImage().height);
 return sprite;
}
