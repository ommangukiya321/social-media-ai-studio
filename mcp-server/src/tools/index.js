import { registerGenerateCaptionTool } from './generate-caption.tool.js';
import { registerGenerateHashtagsTool } from './generate-hashtags.tool.js';
import { registerGenerateImageTool } from './generate-image.tool.js';
import { registerGeneratePostIdeasTool } from './generate-post-ideas.tool.js';
import { registerGeneratePostTool } from './generate-post.tool.js';
import { registerRewritePostTool } from './rewrite-post.tool.js';

export function registerAllTools(server) {
  registerGenerateImageTool(server);
  registerGeneratePostTool(server);
  registerGenerateCaptionTool(server);
  registerGenerateHashtagsTool(server);
  registerGeneratePostIdeasTool(server);
  registerRewritePostTool(server);
}
