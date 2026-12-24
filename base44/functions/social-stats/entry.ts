import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { secrets } from 'base44:runtime';

// SocialCrawl reads public profile data for one handle at a time. Each network
// has its own path in that catalogue, and its own address for the profile, so
// the panel never has to know either.
const NETWORKS = {
  instagram: {
    path: 'instagram/profile',
    profileUrl: (h) => `https://www.instagram.com/${h}/`,
  },
  tiktok: {
    path: 'tiktok/profile',
    profileUrl: (h) => `https://www.tiktok.com/@${h}`,
  },
  youtube: {
    path: 'youtube/channel',
    profileUrl: (h) => `https://www.youtube.com/@${h}`,
  },
  twitter: {
    path: 'twitter/profile',
    profileUrl: (h) => `https://x.com/${h}`,
  },
};

// A count the network did not report stays empty rather than becoming a zero,
// so a missing field never reads as "you lost every follower".
const asNumber = (value) => {
  const n = typeof value === 'string' ? Number(value.replace(/[^0-9.-]/g, '')) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

const firstNumber = (...values) => {
  for (const value of values) {
    const n = asNumber(value);
    if (n !== null) return n;
  }
  return null;
};

// Every network answers in the same envelope, but the counters sit in slightly
// different places: the shared author object, or the network's own ext block.
function readProfile(payload) {
  const a = payload?.author || payload?.channel || payload?.profile || payload || {};
  const ext = a.ext || {};
  return {
    display_name: a.display_name || a.full_name || a.name || a.username || '',
    avatar_url: a.avatar_url || a.profile_pic_url || a.thumbnail_url || '',
    bio: a.bio || a.biography || a.description || '',
    followers: firstNumber(a.followers, a.follower_count, a.followers_count, a.subscribers, a.subscriber_count, ext.followers, ext.followers_count, ext.subscribers),
    following: firstNumber(a.following, a.following_count, a.friends, ext.following, ext.following_count),
    posts: firstNumber(a.posts, a.posts_count, a.media_count, a.video_count, a.videos_count, a.tweets, ext.posts, ext.posts_count, ext.media_count, ext.video_count),
    verified: Boolean(a.verified ?? a.is_verified ?? ext.verified),
  };
}

async function readAccount(platform, handle, apiKey) {
  const network = NETWORKS[platform];
  if (!network) throw new Error(`Unknown network: ${platform}`);
  const res = await fetch(
    `https://www.socialcrawl.dev/v1/${network.path}?handle=${encodeURIComponent(handle)}`,
    {
      headers: { 'x-api-key': apiKey, accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    },
  );
  const json = await res.json().catch(() => null);
  if (!json) throw new Error('SocialCrawl sent no readable answer.');
  if (!json.success) {
    throw new Error(json?.error?.message || json?.error?.type || 'The network did not answer.');
  }
  return { profile: readProfile(json.data), credits: json.credits_remaining ?? null };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    // The panel is the owner's own tool, and every call spends the owner's
    // SocialCrawl credits, so nothing but an admin may run it.
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const apiKey = secrets.get('SOCIALCRAWL_API_KEY');
    if (!apiKey) {
      return Response.json(
        { error: 'The SocialCrawl key has not been saved yet. Add SOCIALCRAWL_API_KEY on the Secrets page.' },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const accountId = body.account_id;

    const accounts = accountId
      ? [await base44.entities.SocialAccount.get(accountId).catch((e) => (e.status === 404 ? null : Promise.reject(e)))].filter(Boolean)
      : (await base44.entities.SocialAccount.filter({}, { sort: '-created_date', limit: 50 })).items;

    if (accountId && accounts.length === 0) {
      return Response.json({ error: 'That account is no longer on the panel.' }, { status: 404 });
    }

    let creditsRemaining = null;
    const synced = await Promise.allSettled(
      accounts.map(async (account) => {
        try {
          const { profile, credits } = await readAccount(account.platform, account.handle, apiKey);
          if (credits !== null) creditsRemaining = credits;
          const now = new Date().toISOString();
          const updated = await base44.entities.SocialAccount.update(account.id, {
            ...profile,
            // The count from before this sync is kept so the panel can show the
            // change since then, with the date it was read on.
            previous_followers: account.followers ?? null,
            previous_synced: account.last_synced || null,
            last_synced: now,
            last_error: '',
            profile_url: NETWORKS[account.platform].profileUrl(account.handle),
          });
          return updated;
        } catch (error) {
          // One network refusing an account must not stop the rest syncing; the
          // reason is kept on the row so the panel can say which one failed.
          const failed = await base44.entities.SocialAccount.update(account.id, {
            last_error: error.message,
          });
          return failed;
        }
      }),
    );

    const rows = synced.map((r) => (r.status === 'fulfilled' ? r.value : null)).filter(Boolean);
    return Response.json({ accounts: rows, credits_remaining: creditsRemaining });
  } catch (error) {
    console.error('social-stats error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}