/**
 * Vetted educational disease & stress guidance for fallback / post-inference explanation.
 * Strictly avoids unsafe exact chemical pesticide dosing and emphasizes local extension review.
 */
export const DISEASE_KNOWLEDGE = {
  'Healthy Leaf': {
    symptoms: ['Uniform green foliage without necrotic spots, powdery coating, or curling.'],
    preventionSteps: [
      'Continue weekly field scouting, especially on lower leaves and field borders.',
      'Maintain balanced irrigation and avoid prolonged leaf wetness overnight.',
    ],
    cautionNote: 'A healthy single-leaf photo does not rule out root, stem, or early-stage pest issues elsewhere in the plot.',
  },
  'Leaf Blight / Fungal Spot': {
    symptoms: [
      'Irregular brown to tan lesions with yellow halos on leaf blades.',
      'Spreads faster under high humidity, dense canopy, or overhead irrigation.',
    ],
    preventionSteps: [
      'Remove and destroy heavily infected lower leaves away from irrigation channels.',
      'Improve air circulation and avoid late-evening irrigation.',
      'Use certified disease-tolerant seed and crop rotation in the next cycle.',
    ],
    cautionNote: 'Confirm fungal vs. bacterial cause with a Krishi Vigyan Kendra (KVK) or local agronomist before purchasing any fungicide.',
  },
  'Yellow Rust / Leaf Rust': {
    symptoms: [
      'Yellow-orange or reddish-brown pustules arranged in stripes or scattered spots on leaves.',
      'Powdery spores rub off easily onto fingers.',
    ],
    preventionSteps: [
      'Inspect neighboring rows immediately as rust spreads rapidly via wind.',
      'Avoid excessive nitrogen top-dressing which softens foliage.',
      'Consult your local agriculture officer promptly for approved rust-management advisory.',
    ],
    cautionNote: 'Do not self-dose broad-spectrum sprays without confirming crop stage and local KVK recommendations.',
  },
  'Powdery Mildew': {
    symptoms: [
      'White, flour-like powdery patches on upper leaf surfaces and tender stems.',
      'Leaves may curl, yellow, or dry prematurely.',
    ],
    preventionSteps: [
      'Avoid overcrowding and excess shade in the canopy.',
      'Prune severely affected shoots where practical in vegetable crops.',
      'Seek local extension guidance on safe, crop-approved sulfur or bio-control options.',
    ],
    cautionNote: 'Product choice and pre-harvest intervals vary sharply by crop; verify locally before application.',
  },
  'Nutrient Chlorosis / Moisture Stress': {
    symptoms: [
      'General yellowing (chlorosis) starting on older leaves (often nitrogen/water stress) or interveinal yellowing.',
      'Leaf tip scorching or wilting during midday heat.',
    ],
    preventionSteps: [
      'Cross-check soil moisture at root depth and review recent soil N/P/K and pH records.',
      'Avoid applying high-salt fertilizers to dry soil without adequate moisture.',
    ],
    cautionNote: 'Visual yellowing overlaps between nutrient deficiency, root damage, and viral stress — confirm with soil/tissue testing.',
  },
  'Uncertain / Low Confidence': {
    symptoms: ['Image lighting, blur, background clutter, or atypical symptoms prevented reliable visual classification.'],
    preventionSteps: [
      'Retake photo in bright indirect daylight with the affected leaf filling 60–80% of the frame against a plain background.',
      'Consult a nearby KVK expert or agricultural extension officer with physical leaf samples.',
    ],
    cautionNote: 'Automated screening could not reliably identify the issue. Never apply chemical treatments based on an uncertain scan.',
  },
};
