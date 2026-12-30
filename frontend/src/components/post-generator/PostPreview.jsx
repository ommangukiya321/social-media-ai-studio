import {
  AlertTriangle,
  BadgeCheck,
  Bookmark,
  Check,
  Copy,
  Eye,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  RefreshCw,
  Repeat2,
  Send,
} from 'lucide-react';
import { Sparkle } from '../icons.jsx';
import Button from '../common/Button.jsx';
import { Spinner } from '../common/Loader.jsx';
import useCopyToClipboard from '../../hooks/useCopyToClipboard.js';
import EmptyState from './EmptyState.jsx';
import PostActions from './PostActions.jsx';
import { getPlatform } from './platforms.js';

function PlatformAvatar({ platform }) {
  const { Icon } = platform;
  if (platform.id === 'instagram') {
    return (
      <span className="pg-post-avatar pg-avatar-instagram" aria-hidden="true">
        <Sparkle size={22} color="#fff" />
      </span>
    );
  }
  return (
    <span className={`pg-post-avatar ${platform.avatarClass}`} aria-hidden="true">
      <Icon size={platform.id === 'x' ? 20 : 23} />
    </span>
  );
}

function PlatformHeader({ platform }) {
  return (
    <div className="flex items-start gap-3">
      <PlatformAvatar platform={platform} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="flex items-center gap-1.5 text-[15.5px] font-bold text-[#07194F]">
          {platform.profileName}
          <BadgeCheck size={17} className="fill-[#075BFA] text-white" aria-label="Verified account" />
        </p>
        <p className="truncate text-[13.5px] text-[#5B6B8C]">
          {platform.handle}
          {platform.subline && <span> · {platform.subline}</span>}
        </p>
      </div>
      {platform.id === 'instagram' && <MoreHorizontal size={19} className="mt-1 shrink-0 text-[#5B6B8C]" aria-hidden="true" />}
      {platform.id === 'facebook' && <Globe size={15} className="mt-1.5 shrink-0 text-[#5B6B8C]" aria-hidden="true" />}
      {platform.id === 'linkedin' && <Globe size={15} className="mt-1.5 shrink-0 text-[#5B6B8C]" aria-hidden="true" />}
    </div>
  );
}

function EngagementRow({ platform }) {
  if (platform.id === 'x') {
    return (
      <div className="pg-engagement" aria-hidden="true">
        <span><MessageCircle size={17} /> 246</span>
        <span><Repeat2 size={18} /> 1.2K</span>
        <span><Heart size={17} /> 3.5K</span>
        <span><Send size={16} /></span>
      </div>
    );
  }
  if (platform.id === 'instagram') {
    return (
      <div className="pg-engagement" aria-hidden="true">
        <span><Heart size={18} /></span>
        <span><MessageCircle size={18} /></span>
        <span><Send size={17} /></span>
        <span className="ml-auto"><Bookmark size={18} /></span>
      </div>
    );
  }
  if (platform.id === 'facebook') {
    return (
      <div className="pg-engagement pg-engagement-labeled" aria-hidden="true">
        <span><Heart size={16} className="fill-[#075BFA] text-[#075BFA]" /> Like</span>
        <span><MessageCircle size={16} /> Comment</span>
        <span><Send size={16} /> Share</span>
      </div>
    );
  }
  return (
    <div className="pg-engagement pg-engagement-labeled" aria-hidden="true">
      <span><Heart size={16} /> Like</span>
      <span><MessageCircle size={16} /> Comment</span>
      <span><Repeat2 size={17} /> Repost</span>
      <span><Send size={16} /> Send</span>
    </div>
  );
}

function GeneratedContent({ post }) {
  const platform = getPlatform(post.platform);
  return (
    <div className="pg-post-preview-body">
      <PlatformHeader platform={platform} />
      <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.65] text-[#24365E]">{post.content}</p>
      {post.hashtags?.length > 0 && (
        <p className="mt-2.5 text-[14.5px] font-medium leading-relaxed text-[#075BFA]">
          {post.hashtags.join(' ')}
        </p>
      )}
      <EngagementRow platform={platform} />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center px-5 py-12" role="status" aria-live="polite">
      <span className="pg-loading-pulse"><Spinner size={30} className="text-[#075BFA]" /></span>
      <h3 className="pg-font-head mt-5 text-[17px] font-bold text-[#07194F]">Generating your post…</h3>
      <p className="mt-1.5 text-[13.5px] text-[#5B6B8C]">Our AI is crafting the perfect words for your audience.</p>
      <div className="mt-7 w-full max-w-[460px] space-y-3" aria-hidden="true">
        <div className="pg-skeleton w-full" />
        <div className="pg-skeleton w-[86%]" />
        <div className="pg-skeleton w-[64%]" />
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  const notConfigured =
    error?.code === 'SERVICE_NOT_CONFIGURED' || error?.code === 'AI_NOT_CONFIGURED';
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center" role="alert">
      <span className="pg-error-icon"><AlertTriangle size={28} /></span>
      <h3 className="pg-font-head mt-5 text-[18px] font-bold text-[#07194F]">
        {notConfigured ? 'AI service not connected yet' : 'Could not generate your post'}
      </h3>
      <p className="mt-2 max-w-[480px] text-[14px] leading-relaxed text-[#5B6B8C]">{error?.message}</p>
      {notConfigured && (
        <p className="mt-4 text-[13px] text-[#5B6B8C]">
          Add <code className="pg-code-chip">XAI_API_KEY</code> (Grok) or{' '}
          <code className="pg-code-chip">GROQ_API_KEY</code> to the backend{' '}
          <code className="pg-code-chip">.env</code> file, then restart{' '}
          <code className="pg-code-chip">npm start</code> in the backend folder.
        </p>
      )}
      <Button variant="outline" className="pg-action-btn mt-6" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Try Again
      </Button>
    </div>
  );
}

export default function PostPreview({ generator }) {
  const {
    status,
    post,
    error,
    fullText,
    characterCount,
    regenerate,
    generate,
    isLoading,
  } = generator;
  const { copied, copy } = useCopyToClipboard();
  const hasPost = status === 'success' && post;

  return (
    <section className="pg-card pg-preview-card" aria-labelledby="preview-card-title">
      <div className="flex items-center gap-4 pb-5">
        <span className="pg-card-icon pg-card-icon-eye"><Eye size={21} /></span>
        <h2 id="preview-card-title" className="pg-font-head text-[21px] font-bold text-[#07194F]">
          Your Post Preview
        </h2>
        <div className="ml-auto flex items-center gap-3">
          {hasPost && (
            <span className="hidden text-[12.5px] font-medium text-[#93A7D9] sm:block">
              {characterCount} characters
            </span>
          )}
          <button
            type="button"
            className={`pg-copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={() => copy(fullText)}
            disabled={!hasPost}
            title={hasPost ? 'Copy generated post' : 'Generate a post first'}
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {status === 'loading' && <LoadingState />}
      {status === 'error' && <ErrorState error={error} onRetry={generate} />}
      {status === 'idle' && <EmptyState />}
      {hasPost && (
        <>
          <GeneratedContent post={post} />
          <PostActions
            text={fullText}
            platform={post.platform}
            onRegenerate={regenerate}
            isLoading={isLoading}
            onCopyFallback={copy}
          />
        </>
      )}
    </section>
  );
}
