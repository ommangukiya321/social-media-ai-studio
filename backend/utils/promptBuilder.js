export function buildImagePrompt(userPrompt) {
  const description = String(userPrompt).trim();

  return `Create a high-quality image based on this description:

${description}

Image quality:
- Highly detailed
- Realistic textures
- Professional composition
- Cinematic lighting
- Natural shadows
- Sharp focus
- Beautiful color grading`;
}

export default buildImagePrompt;
