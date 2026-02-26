'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa'
import {
  FiCopy,
  FiCheck,
  FiTrendingUp,
  FiClock,
  FiTarget,
  FiSend,
  FiChevronDown,
  FiChevronUp,
  FiRefreshCw,
  FiHash,
  FiFileText,
  FiLayers,
  FiZap,
  FiEye,
  FiCalendar,
  FiArrowLeft,
} from 'react-icons/fi'

// -------------------------------------------------------------------
// Types
// -------------------------------------------------------------------

interface TrendInsight {
  trend_title: string
  description: string
  relevance_score: string
}

interface TrendInsights {
  key_trends: TrendInsight[]
  trending_hashtags: {
    linkedin: string[]
    twitter: string[]
    instagram: string[]
  }
  timely_hooks: string[]
  content_angles: string[]
}

interface LinkedInPost {
  day: string
  post_type: string
  content: string
  hashtags: string[]
  posting_time: string
  engagement_tip: string
}

interface LinkedInContent {
  posts: LinkedInPost[]
  weekly_strategy_note: string
}

interface Tweet {
  day: string
  tweet_type: string
  content: string
  thread_tweets: string[]
  hashtags: string[]
  posting_time: string
  engagement_hook: string
}

interface TwitterContent {
  tweets: Tweet[]
  weekly_strategy_note: string
}

interface InstagramPost {
  day: string
  post_type: string
  visual_concept: string
  caption: string
  hashtags: string[]
  posting_time: string
  story_ideas: string[]
  cta: string
}

interface InstagramContent {
  posts: InstagramPost[]
  weekly_strategy_note: string
}

interface WeeklyOverview {
  themes_covered: string[]
  strategic_summary: string
  brand_voice_notes: string
}

interface ManagerResponse {
  weekly_overview: WeeklyOverview
  trend_insights: TrendInsights
  linkedin_content: LinkedInContent
  twitter_content: TwitterContent
  instagram_content: InstagramContent
}

// -------------------------------------------------------------------
// Constants
// -------------------------------------------------------------------

const MANAGER_AGENT_ID = '69a0db429d5b0b588144c6e4'

const BRAND_VOICES = [
  'Professional',
  'Casual',
  'Bold',
  'Inspirational',
  'Educational',
  'Witty',
]

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'Twitter/X' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'trends', label: 'Trends' },
] as const

type TabId = (typeof TABS)[number]['id']

const LOADING_MESSAGES = [
  'Researching current trends...',
  'Analyzing your industry landscape...',
  'Crafting LinkedIn posts...',
  'Writing engaging tweets...',
  'Creating Instagram captions...',
  'Optimizing hashtag strategy...',
  'Finalizing content calendar...',
]

// -------------------------------------------------------------------
// Sample Data
// -------------------------------------------------------------------

const SAMPLE_DATA: ManagerResponse = {
  weekly_overview: {
    themes_covered: [
      'AI in Marketing',
      'Content Strategy 2025',
      'Brand Authenticity',
    ],
    strategic_summary:
      'This week focuses on establishing thought leadership in AI-driven marketing while maintaining authentic brand voice. Content is designed to drive engagement through timely industry insights and actionable tips.',
    brand_voice_notes:
      'Maintain a professional yet approachable tone. Use data-driven claims with relatable examples. Prioritize value-first content.',
  },
  trend_insights: {
    key_trends: [
      {
        trend_title: 'AI-Powered Content Creation',
        description:
          'Businesses are increasingly using AI tools for content ideation and drafting, with 67% of marketers reporting improved efficiency.',
        relevance_score: '9.2/10',
      },
      {
        trend_title: 'Short-Form Video Dominance',
        description:
          'Short-form video continues to outperform other formats with 2.5x higher engagement rates across platforms.',
        relevance_score: '8.8/10',
      },
      {
        trend_title: 'Community-Led Growth',
        description:
          'Brands building engaged communities see 3x better retention. Focus on creating spaces for audience interaction.',
        relevance_score: '8.5/10',
      },
    ],
    trending_hashtags: {
      linkedin: ['#AIMarketing', '#ContentStrategy', '#B2BMarketing', '#ThoughtLeadership'],
      twitter: ['#MarketingTips', '#AITools', '#ContentCreation', '#GrowthHacking'],
      instagram: ['#marketingstrategy', '#contentcreator', '#digitalmarketing', '#brandbuilding'],
    },
    timely_hooks: [
      'New study reveals AI adoption rates in marketing teams',
      'Q1 social media algorithm changes you need to know',
      'Why authentic content outperforms polished content in 2025',
    ],
    content_angles: [
      'Behind-the-scenes of AI-assisted content creation',
      'Data comparisons: AI vs human-only content performance',
      'Step-by-step guides for implementing AI tools',
      'Industry predictions backed by current data',
    ],
  },
  linkedin_content: {
    posts: [
      {
        day: 'Monday',
        post_type: 'Thought Leadership',
        content:
          'I used to spend 8 hours crafting a single content strategy.\n\nNow, with AI-assisted workflows, I do it in 2.\n\nBut here\'s what most people get wrong about AI in marketing:\n\nIt\'s not about replacing creativity. It\'s about amplifying it.\n\nHere are 3 ways I use AI without losing my brand voice:\n\n1. Ideation sprints - AI generates 50 ideas, I pick the best 5\n2. Draft acceleration - AI creates first drafts, I add personality\n3. Data analysis - AI spots patterns in engagement data I\'d miss\n\nThe result? 3x more content, same authentic voice.\n\nWhat\'s your experience with AI in content creation?',
        hashtags: ['#AIMarketing', '#ContentStrategy', '#MarketingInnovation'],
        posting_time: '8:30 AM EST',
        engagement_tip:
          'End with a question to drive comments. Respond to every comment within the first hour.',
      },
      {
        day: 'Wednesday',
        post_type: 'Industry Insight',
        content:
          'The latest data is in: brands that post consistently outperform sporadic posters by 4.2x.\n\nBut consistency doesn\'t mean posting for the sake of posting.\n\nIt means having a strategic content calendar that aligns with your business goals.\n\nHere\'s the framework we use:\n\n- Monday: Thought leadership\n- Tuesday: Industry insights\n- Wednesday: How-to content\n- Thursday: Community engagement\n- Friday: Weekly roundup\n\nEach post serves a purpose. Each builds on the last.\n\nSave this framework and try it for 4 weeks.',
        hashtags: ['#ContentCalendar', '#B2BMarketing', '#LinkedInStrategy'],
        posting_time: '10:00 AM EST',
        engagement_tip:
          'Use a numbered list format for easy scanning. Include a save-worthy framework.',
      },
      {
        day: 'Friday',
        post_type: 'Case Study',
        content:
          'Case Study: How we grew our LinkedIn engagement by 340% in 90 days.\n\nStarting point: 50 impressions per post\nEnding point: 2,200+ impressions per post\n\nWhat changed:\n\n1. We stopped selling and started teaching\n2. We replied to every single comment\n3. We used data to find our best posting times\n4. We created content series, not one-off posts\n\nThe biggest lesson? People don\'t engage with brands. They engage with value.\n\nDrop a comment if you want the full breakdown.',
        hashtags: ['#LinkedInGrowth', '#CaseStudy', '#SocialMediaMarketing'],
        posting_time: '9:00 AM EST',
        engagement_tip:
          'Case studies with specific numbers perform 2x better. Always include before/after metrics.',
      },
    ],
    weekly_strategy_note:
      'Focus on storytelling and personal experience this week. LinkedIn algorithm favors posts that spark meaningful conversations. Aim for 3-5 posts with at least one carousel or document post.',
  },
  twitter_content: {
    tweets: [
      {
        day: 'Monday',
        tweet_type: 'Standalone',
        content:
          'AI won\'t replace marketers.\n\nBut marketers who use AI will replace those who don\'t.\n\nThe shift is happening faster than most realize.',
        thread_tweets: [],
        hashtags: ['#AIMarketing', '#MarketingTips'],
        posting_time: '9:00 AM EST',
        engagement_hook: 'Contrarian take that drives debate',
      },
      {
        day: 'Tuesday',
        tweet_type: 'Thread',
        content:
          'I analyzed 500 viral LinkedIn posts.\n\nHere are the 7 patterns they all share:',
        thread_tweets: [
          '1/ They open with a hook that creates curiosity.\n\nNot "I\'m excited to announce"\nBut "I almost quit my job last Tuesday"',
          '2/ They use white space aggressively.\n\nShort paragraphs.\nOne-line sentences.\nEasy to scan on mobile.',
          '3/ They include specific numbers.\n\nNot "we grew a lot"\nBut "we grew 340% in 90 days"',
          '4/ They end with a clear CTA.\n\nA question, a save prompt, or a follow request.\n\nEvery viral post asks for something.',
          '5/ They provide genuine value.\n\nFrameworks, templates, lessons learned.\nThings people actually save and use.',
        ],
        hashtags: ['#ContentTips', '#LinkedInGrowth'],
        posting_time: '12:00 PM EST',
        engagement_hook: 'Data-backed thread with actionable insights',
      },
      {
        day: 'Thursday',
        tweet_type: 'Standalone',
        content:
          'Your content strategy for 2025 in one line:\n\nCreate less content. Make each piece 10x more valuable.',
        thread_tweets: [],
        hashtags: ['#ContentStrategy', '#Marketing2025'],
        posting_time: '2:00 PM EST',
        engagement_hook: 'Simple, contrarian advice that invites retweets',
      },
    ],
    weekly_strategy_note:
      'Mix standalone tweets with one thread this week. Twitter/X algorithm rewards conversation -- quote tweet your own posts with added context. Engage in replies under trending marketing topics.',
  },
  instagram_content: {
    posts: [
      {
        day: 'Monday',
        post_type: 'Carousel',
        visual_concept:
          'Clean, modern slides with bold typography. Slide 1: Hook question. Slides 2-6: Each AI tip with icon. Slide 7: CTA to save. Brand colors: navy blue and coral.',
        caption:
          'Stop scrolling. You need to see this.\n\nI tested 5 AI tools for content creation and here are the honest results.\n\nSwipe to see which ones actually saved me time (and which were total hype).\n\nThe truth? Only 2 out of 5 were worth keeping.\n\nSave this for when you\'re ready to level up your content game.',
        hashtags: [
          '#contentmarketing',
          '#aitools',
          '#marketingtips',
          '#socialmediastrategy',
          '#contentcreation',
          '#digitalmarketing',
          '#marketingstrategy',
          '#contentcreator',
        ],
        posting_time: '11:00 AM EST',
        story_ideas: [
          'Behind-the-scenes of testing AI tools',
          'Poll: Which AI tool do you use?',
          'Quick tip video on your favorite tool',
        ],
        cta: 'Save this post and share it with a fellow marketer who needs to see this!',
      },
      {
        day: 'Wednesday',
        post_type: 'Reel',
        visual_concept:
          'Fast-paced editing with text overlays. Show before/after of content creation process. Trending audio. 15-30 seconds. End with screen recording of results.',
        caption:
          'POV: You just discovered AI-powered content creation.\n\nBefore: 4 hours per post\nAfter: 45 minutes per post\n\nAnd the quality? Even better.\n\nHere\'s the exact workflow I use every single day.\n\nFollow for more marketing tips that actually work.',
        hashtags: [
          '#marketingreels',
          '#contentcreator',
          '#aicontent',
          '#marketinghacks',
          '#reelsinstagram',
          '#digitalmarketingtips',
        ],
        posting_time: '6:00 PM EST',
        story_ideas: [
          'Share reel to stories with poll sticker',
          'Q&A box: ask about content workflow',
        ],
        cta: 'Follow + save for the full tutorial dropping Friday!',
      },
      {
        day: 'Friday',
        post_type: 'Quote Card',
        visual_concept:
          'Minimalist design with centered text on soft gradient background. Quote in bold serif font. Attribution in smaller sans-serif below. Subtle texture overlay.',
        caption:
          '"The best marketing doesn\'t feel like marketing."\n\nThis quote changed how I approach every piece of content.\n\nWhen you focus on adding value first, the marketing takes care of itself.\n\nDouble tap if you agree.',
        hashtags: [
          '#marketingquotes',
          '#contentisking',
          '#brandbuilding',
          '#marketingwisdom',
          '#socialmediatips',
        ],
        posting_time: '9:00 AM EST',
        story_ideas: [
          'Share quote with your take on it',
          'Ask followers for their favorite marketing quote',
        ],
        cta: 'Tag someone who needs to hear this today.',
      },
    ],
    weekly_strategy_note:
      'Mix content types: 1 carousel, 1 reel, 1 static post. Use Stories daily to drive engagement to main feed posts. Leverage the collab feature for at least one post. Use 20-30 hashtags split between high-volume and niche.',
  },
}

// -------------------------------------------------------------------
// Parse helper
// -------------------------------------------------------------------

function parseAgentResponse(result: any): ManagerResponse | null {
  if (!result || !result.success) return null

  let data = result.response?.result

  if (data && typeof data === 'object') {
    if (data.result && typeof data.result === 'object' && !data.weekly_overview) {
      data = data.result
    }
    if (data.response && typeof data.response === 'object' && !data.weekly_overview) {
      data = data.response
      if (data.result && typeof data.result === 'object') {
        data = data.result
      }
    }
  }

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return null
    }
  }

  if (!data || typeof data !== 'object') return null

  if (
    !data.weekly_overview &&
    !data.linkedin_content &&
    !data.twitter_content &&
    !data.instagram_content
  ) {
    const keys = Object.keys(data)
    for (const key of keys) {
      const val = data[key]
      if (val && typeof val === 'object' && (val.weekly_overview || val.linkedin_content)) {
        data = val
        break
      }
    }
  }

  return data as ManagerResponse
}

// -------------------------------------------------------------------
// Clipboard helper
// -------------------------------------------------------------------

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}

// -------------------------------------------------------------------
// ErrorBoundary
// -------------------------------------------------------------------

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// -------------------------------------------------------------------
// Sub-components
// -------------------------------------------------------------------

function CopyButton({
  textToCopy,
  copiedId,
  id,
  onCopy,
}: {
  textToCopy: string
  copiedId: string | null
  id: string
  onCopy: (id: string) => void
}) {
  const isCopied = copiedId === id
  const handleCopy = async () => {
    const ok = await copyToClipboard(textToCopy)
    if (ok) onCopy(id)
  }
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 border border-slate-600 hover:border-slate-500 hover:bg-slate-700 text-slate-300"
    >
      {isCopied ? (
        <>
          <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-emerald-400">Copied!</span>
        </>
      ) : (
        <>
          <FiCopy className="w-3.5 h-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  )
}

function HashtagPills({
  hashtags,
  color,
}: {
  hashtags: string[]
  color?: string
}) {
  if (!Array.isArray(hashtags) || hashtags.length === 0) return null
  const bgClass =
    color === 'linkedin'
      ? 'bg-blue-500/15 text-blue-400'
      : color === 'twitter'
        ? 'bg-slate-500/20 text-slate-300'
        : color === 'instagram'
          ? 'bg-pink-500/15 text-pink-400'
          : 'bg-blue-500/15 text-blue-400'
  return (
    <div className="flex flex-wrap gap-1.5">
      {hashtags.map((tag, i) => (
        <span
          key={i}
          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${bgClass}`}
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: number | string
  color: string
}) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
      <div className={`p-2.5 rounded-lg ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  )
}

function StrategyNoteCard({ note }: { note: string }) {
  if (!note) return null
  return (
    <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-slate-800/80 to-slate-800/40 border border-slate-700/50">
      <div className="flex items-center gap-2 mb-2">
        <FiTarget className="w-4 h-4 text-amber-400" />
        <h3 className="text-sm font-semibold text-amber-400">Weekly Strategy</h3>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed">{note}</p>
    </div>
  )
}

// -------------------------------------------------------------------
// Tab Content Components
// -------------------------------------------------------------------

function OverviewTab({ data }: { data: ManagerResponse }) {
  const overview = data?.weekly_overview
  const linkedinCount = Array.isArray(data?.linkedin_content?.posts)
    ? data.linkedin_content.posts.length
    : 0
  const twitterCount = Array.isArray(data?.twitter_content?.tweets)
    ? data.twitter_content.tweets.length
    : 0
  const instagramCount = Array.isArray(data?.instagram_content?.posts)
    ? data.instagram_content.posts.length
    : 0
  const totalPosts = linkedinCount + twitterCount + instagramCount

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FiFileText className="w-5 h-5 text-white" />}
          label="Total Posts"
          value={totalPosts}
          color="bg-gradient-to-br from-blue-600 to-purple-600"
        />
        <StatCard
          icon={<FaLinkedin className="w-5 h-5 text-white" />}
          label="LinkedIn Posts"
          value={linkedinCount}
          color="bg-[#0A66C2]"
        />
        <StatCard
          icon={<FaTwitter className="w-5 h-5 text-white" />}
          label="Tweets"
          value={twitterCount}
          color="bg-slate-700"
        />
        <StatCard
          icon={<FaInstagram className="w-5 h-5 text-white" />}
          label="Instagram Posts"
          value={instagramCount}
          color="bg-gradient-to-br from-purple-600 to-pink-600"
        />
      </div>

      {/* Strategic Summary */}
      {overview && (
        <div className="p-6 rounded-xl bg-slate-800/60 border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FiLayers className="w-5 h-5 text-blue-400" />
            Strategic Summary
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            {overview?.strategic_summary ?? ''}
          </p>

          {Array.isArray(overview?.themes_covered) &&
            overview.themes_covered.length > 0 && (
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Themes Covered
                </h4>
                <div className="flex flex-wrap gap-2">
                  {overview.themes_covered.map((theme, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/20"
                    >
                      {theme}
                    </span>
                  ))}
                </div>
              </div>
            )}

          {overview?.brand_voice_notes && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Brand Voice Notes
              </h4>
              <p className="text-sm text-slate-300">{overview.brand_voice_notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function LinkedInTab({
  data,
  copiedId,
  onCopy,
}: {
  data: ManagerResponse
  copiedId: string | null
  onCopy: (id: string) => void
}) {
  const linkedin = data?.linkedin_content
  const posts = Array.isArray(linkedin?.posts) ? linkedin.posts : []

  return (
    <div className="space-y-6">
      <StrategyNoteCard note={linkedin?.weekly_strategy_note ?? ''} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {posts.map((post, i) => {
          const copyText = `${post?.content ?? ''}\n\n${Array.isArray(post?.hashtags) ? post.hashtags.join(' ') : ''}`
          return (
            <div
              key={i}
              className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-[#0A66C2]/30 transition-all duration-300 flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0A66C2]/20 text-[#5B9BD5]">
                    {post?.day ?? ''}
                  </span>
                  <span className="px-2 py-1 rounded-md text-xs font-medium bg-slate-700/60 text-slate-300">
                    {post?.post_type ?? ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <FiClock className="w-3.5 h-3.5" />
                  {post?.posting_time ?? ''}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 mb-4">
                <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {post?.content ?? ''}
                </div>
              </div>

              {/* Hashtags */}
              <div className="mb-3">
                <HashtagPills hashtags={post?.hashtags ?? []} color="linkedin" />
              </div>

              {/* Engagement Tip */}
              {post?.engagement_tip && (
                <div className="p-3 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 mb-3">
                  <div className="flex items-start gap-2">
                    <FiZap className="w-3.5 h-3.5 text-[#5B9BD5] mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-300">{post.engagement_tip}</p>
                  </div>
                </div>
              )}

              {/* Copy */}
              <div className="flex justify-end">
                <CopyButton
                  textToCopy={copyText}
                  copiedId={copiedId}
                  id={`linkedin-${i}`}
                  onCopy={onCopy}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TwitterTab({
  data,
  copiedId,
  onCopy,
}: {
  data: ManagerResponse
  copiedId: string | null
  onCopy: (id: string) => void
}) {
  const twitter = data?.twitter_content
  const tweets = Array.isArray(twitter?.tweets) ? twitter.tweets : []

  return (
    <div className="space-y-6">
      <StrategyNoteCard note={twitter?.weekly_strategy_note ?? ''} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {tweets.map((tweet, i) => {
          const threadTexts = Array.isArray(tweet?.thread_tweets)
            ? tweet.thread_tweets
            : []
          const fullText = [tweet?.content ?? '', ...threadTexts].join('\n\n')
          const copyText = `${fullText}\n\n${Array.isArray(tweet?.hashtags) ? tweet.hashtags.join(' ') : ''}`

          return (
            <div
              key={i}
              className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-slate-500/40 transition-all duration-300 flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-700 text-slate-200">
                    {tweet?.day ?? ''}
                  </span>
                  <span className="px-2 py-1 rounded-md text-xs font-medium bg-slate-700/60 text-slate-300">
                    {tweet?.tweet_type ?? ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <FiClock className="w-3.5 h-3.5" />
                  {tweet?.posting_time ?? ''}
                </div>
              </div>

              {/* Main tweet */}
              <div className="flex-1 mb-3">
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {tweet?.content ?? ''}
                </p>
              </div>

              {/* Thread chain */}
              {threadTexts.length > 0 && (
                <div className="mb-4 pl-3 border-l-2 border-slate-600 space-y-3">
                  {threadTexts.map((t, j) => (
                    <p
                      key={j}
                      className="text-sm text-slate-300 leading-relaxed whitespace-pre-line"
                    >
                      {t}
                    </p>
                  ))}
                </div>
              )}

              {/* Hashtags */}
              <div className="mb-3">
                <HashtagPills hashtags={tweet?.hashtags ?? []} color="twitter" />
              </div>

              {/* Engagement hook */}
              {tweet?.engagement_hook && (
                <div className="p-3 rounded-lg bg-slate-700/40 border border-slate-600/50 mb-3">
                  <div className="flex items-start gap-2">
                    <FiZap className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-300">
                      <span className="font-medium text-slate-200">Hook: </span>
                      {tweet.engagement_hook}
                    </p>
                  </div>
                </div>
              )}

              {/* Copy */}
              <div className="flex justify-end">
                <CopyButton
                  textToCopy={copyText}
                  copiedId={copiedId}
                  id={`twitter-${i}`}
                  onCopy={onCopy}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function InstagramTab({
  data,
  copiedId,
  onCopy,
}: {
  data: ManagerResponse
  copiedId: string | null
  onCopy: (id: string) => void
}) {
  const instagram = data?.instagram_content
  const posts = Array.isArray(instagram?.posts) ? instagram.posts : []

  return (
    <div className="space-y-6">
      <StrategyNoteCard note={instagram?.weekly_strategy_note ?? ''} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {posts.map((post, i) => {
          const copyText = `${post?.caption ?? ''}\n\n${Array.isArray(post?.hashtags) ? post.hashtags.join(' ') : ''}`
          const storyIdeas = Array.isArray(post?.story_ideas)
            ? post.story_ideas
            : []

          return (
            <div
              key={i}
              className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-[#E1306C]/30 transition-all duration-300 flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-gradient-to-r from-purple-600/20 to-pink-600/20 text-pink-400 border border-pink-500/20">
                    {post?.day ?? ''}
                  </span>
                  <span className="px-2 py-1 rounded-md text-xs font-medium bg-slate-700/60 text-slate-300">
                    {post?.post_type ?? ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <FiClock className="w-3.5 h-3.5" />
                  {post?.posting_time ?? ''}
                </div>
              </div>

              {/* Visual Concept */}
              {post?.visual_concept && (
                <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-purple-900/20 to-pink-900/20 border border-purple-500/15">
                  <div className="flex items-start gap-2">
                    <FiEye className="w-3.5 h-3.5 text-purple-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-purple-300 mb-1">
                        Visual Concept
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {post.visual_concept}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Caption */}
              <div className="flex-1 mb-4">
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {post?.caption ?? ''}
                </p>
              </div>

              {/* Hashtags */}
              <div className="mb-3">
                <HashtagPills hashtags={post?.hashtags ?? []} color="instagram" />
              </div>

              {/* Story Ideas */}
              {storyIdeas.length > 0 && (
                <div className="mb-3 p-3 rounded-lg bg-slate-700/30 border border-slate-600/40">
                  <p className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                    <FiLayers className="w-3.5 h-3.5 text-pink-400" />
                    Story Ideas
                  </p>
                  <ul className="space-y-1">
                    {storyIdeas.map((idea, j) => (
                      <li
                        key={j}
                        className="text-xs text-slate-400 flex items-start gap-1.5"
                      >
                        <span className="text-pink-400/60 mt-0.5">-</span>
                        {idea}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA */}
              {post?.cta && (
                <div className="p-3 rounded-lg bg-[#E1306C]/10 border border-[#E1306C]/20 mb-3">
                  <p className="text-xs text-pink-300">
                    <span className="font-semibold">CTA: </span>
                    {post.cta}
                  </p>
                </div>
              )}

              {/* Copy */}
              <div className="flex justify-end">
                <CopyButton
                  textToCopy={copyText}
                  copiedId={copiedId}
                  id={`instagram-${i}`}
                  onCopy={onCopy}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TrendsTab({ data }: { data: ManagerResponse }) {
  const trends = data?.trend_insights
  const keyTrends = Array.isArray(trends?.key_trends) ? trends.key_trends : []
  const timelyHooks = Array.isArray(trends?.timely_hooks)
    ? trends.timely_hooks
    : []
  const contentAngles = Array.isArray(trends?.content_angles)
    ? trends.content_angles
    : []
  const trendingHashtags = trends?.trending_hashtags

  const [expandedTrend, setExpandedTrend] = useState<number | null>(null)

  return (
    <div className="space-y-6">
      {/* Key Trends */}
      {keyTrends.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <FiTrendingUp className="w-5 h-5 text-emerald-400" />
            Key Trends
          </h3>
          <div className="space-y-3">
            {keyTrends.map((trend, i) => (
              <div
                key={i}
                className="rounded-xl bg-slate-800/60 border border-slate-700/50 overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedTrend(expandedTrend === i ? null : i)
                  }
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-sm font-semibold text-white truncate">
                      {trend?.trend_title ?? ''}
                    </span>
                    {trend?.relevance_score && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shrink-0">
                        {trend.relevance_score}
                      </span>
                    )}
                  </div>
                  {expandedTrend === i ? (
                    <FiChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                  ) : (
                    <FiChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                  )}
                </button>
                {expandedTrend === i && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {trend?.description ?? ''}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trending Hashtags per Platform */}
      {trendingHashtags && (
        <div>
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <FiHash className="w-5 h-5 text-blue-400" />
            Trending Hashtags
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <FaLinkedin className="w-4 h-4 text-[#0A66C2]" />
                <span className="text-sm font-medium text-white">LinkedIn</span>
              </div>
              <HashtagPills
                hashtags={trendingHashtags?.linkedin ?? []}
                color="linkedin"
              />
            </div>
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <FaTwitter className="w-4 h-4 text-slate-300" />
                <span className="text-sm font-medium text-white">Twitter/X</span>
              </div>
              <HashtagPills
                hashtags={trendingHashtags?.twitter ?? []}
                color="twitter"
              />
            </div>
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <FaInstagram className="w-4 h-4 text-[#E1306C]" />
                <span className="text-sm font-medium text-white">Instagram</span>
              </div>
              <HashtagPills
                hashtags={trendingHashtags?.instagram ?? []}
                color="instagram"
              />
            </div>
          </div>
        </div>
      )}

      {/* Timely Hooks */}
      {timelyHooks.length > 0 && (
        <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
            <FiZap className="w-5 h-5 text-amber-400" />
            Timely Hooks
          </h3>
          <ul className="space-y-2">
            {timelyHooks.map((hook, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-300"
              >
                <span className="w-5 h-5 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {hook}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Content Angles */}
      {contentAngles.length > 0 && (
        <div className="p-5 rounded-xl bg-slate-800/60 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
            <FiTarget className="w-5 h-5 text-purple-400" />
            Content Angles
          </h3>
          <ul className="space-y-2">
            {contentAngles.map((angle, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-300"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0 mt-2" />
                {angle}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// -------------------------------------------------------------------
// Main Page
// -------------------------------------------------------------------

export default function Page() {
  // Form state
  const [industry, setIndustry] = useState('')
  const [themes, setThemes] = useState('')
  const [goals, setGoals] = useState('')
  const [brandVoice, setBrandVoice] = useState('Professional')
  const [audience, setAudience] = useState('')

  // App state
  const [isLoading, setIsLoading] = useState(false)
  const [contentData, setContentData] = useState<ManagerResponse | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [showSampleData, setShowSampleData] = useState(false)
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0)

  const sessionId = useRef('')

  // Initialize sessionId on mount
  useEffect(() => {
    sessionId.current = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      (c) => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      }
    )
  }, [])

  // Cycle loading messages
  useEffect(() => {
    if (!isLoading) return
    const timer = setInterval(() => {
      setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [isLoading])

  // Clear copied state after 2s
  useEffect(() => {
    if (!copiedId) return
    const timer = setTimeout(() => setCopiedId(null), 2000)
    return () => clearTimeout(timer)
  }, [copiedId])

  const handleCopy = useCallback((id: string) => {
    setCopiedId(id)
  }, [])

  const displayData =
    showSampleData && !contentData ? SAMPLE_DATA : contentData

  const handleGenerate = async () => {
    if (!industry.trim()) {
      setErrorMsg('Please enter your industry or niche.')
      return
    }
    setErrorMsg('')
    setIsLoading(true)
    setLoadingMsgIndex(0)
    setContentData(null)

    const message = `
Weekly Content Brief:
- Industry/Niche: ${industry}
- Weekly Themes: ${themes || 'General industry topics'}
- Goals for the Week: ${goals || 'Increase engagement and brand awareness'}
- Brand Voice: ${brandVoice}
- Target Audience: ${audience || 'Industry professionals and decision makers'}

Please generate a complete weekly social media content calendar for LinkedIn, Twitter/X, and Instagram based on this brief. Research current trends first, then create platform-specific posts with captions, hashtags, and optimal posting times.
`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID, {
        session_id: sessionId.current,
      })

      const parsed = parseAgentResponse(result)
      if (parsed) {
        setContentData(parsed)
        setActiveTab('overview')
      } else {
        setErrorMsg(
          'Unable to parse the response. Please try again.'
        )
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setContentData(null)
    setActiveTab('overview')
    setErrorMsg('')
  }

  const getTabCount = (tabId: TabId): number | null => {
    if (!displayData) return null
    switch (tabId) {
      case 'linkedin':
        return Array.isArray(displayData?.linkedin_content?.posts)
          ? displayData.linkedin_content.posts.length
          : 0
      case 'twitter':
        return Array.isArray(displayData?.twitter_content?.tweets)
          ? displayData.twitter_content.tweets.length
          : 0
      case 'instagram':
        return Array.isArray(displayData?.instagram_content?.posts)
          ? displayData.instagram_content.posts.length
          : 0
      case 'trends':
        return Array.isArray(displayData?.trend_insights?.key_trends)
          ? displayData.trend_insights.key_trends.length
          : 0
      default:
        return null
    }
  }

  const getTabIcon = (tabId: TabId) => {
    switch (tabId) {
      case 'overview':
        return <FiLayers className="w-4 h-4" />
      case 'linkedin':
        return <FaLinkedin className="w-4 h-4" />
      case 'twitter':
        return <FaTwitter className="w-4 h-4" />
      case 'instagram':
        return <FaInstagram className="w-4 h-4" />
      case 'trends':
        return <FiTrendingUp className="w-4 h-4" />
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white">
        {/* Header */}
        <header className="border-b border-slate-800/60 bg-slate-950/60 backdrop-blur-sm sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
                <FiCalendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">
                  Social Content Studio
                </h1>
                <p className="text-xs text-slate-400">
                  AI-Powered Weekly Content Calendar
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Sample Data</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showSampleData}
                  onClick={() => setShowSampleData(!showSampleData)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none ${showSampleData ? 'bg-blue-500' : 'bg-slate-700'}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${showSampleData ? 'translate-x-[18px]' : 'translate-x-[2px]'}`}
                  />
                </button>
              </div>

              {displayData && (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                >
                  <FiArrowLeft className="w-3.5 h-3.5" />
                  New Brief
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div
            className={`flex flex-col ${displayData ? 'lg:flex-row' : ''} gap-8`}
          >
            {/* Briefing Panel */}
            <div
              className={`transition-all duration-500 ${displayData ? 'lg:w-[340px] lg:shrink-0' : 'max-w-xl mx-auto w-full'}`}
            >
              <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-5">
                  <FiFileText className="w-5 h-5 text-blue-400" />
                  <h2 className="text-base font-semibold text-white">
                    Content Brief
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Industry */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Industry / Niche{' '}
                      <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. SaaS, Healthcare, E-commerce"
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-600/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                    />
                  </div>

                  {/* Themes */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Weekly Themes
                    </label>
                    <input
                      type="text"
                      value={themes}
                      onChange={(e) => setThemes(e.target.value)}
                      placeholder="e.g. AI trends, productivity, growth"
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-600/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                    />
                  </div>

                  {/* Goals */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Goals for the Week
                    </label>
                    <textarea
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      placeholder="e.g. Drive newsletter signups, build thought leadership"
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-600/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all resize-none"
                    />
                  </div>

                  {/* Brand Voice */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Brand Voice
                    </label>
                    <select
                      value={brandVoice}
                      onChange={(e) => setBrandVoice(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-600/50 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                    >
                      {BRAND_VOICES.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Target Audience */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Target Audience
                    </label>
                    <input
                      type="text"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      placeholder="e.g. Marketing managers, startup founders"
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-600/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                    />
                  </div>

                  {/* Error */}
                  {errorMsg && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                      {errorMsg}
                      <button
                        onClick={() => setErrorMsg('')}
                        className="ml-2 text-red-300 hover:text-red-200 underline text-xs"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {/* Generate Button */}
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30"
                  >
                    {isLoading ? (
                      <>
                        <FiRefreshCw className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FiSend className="w-4 h-4" />
                        Generate Weekly Content
                      </>
                    )}
                  </button>

                  {/* Loading Message */}
                  {isLoading && (
                    <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-700/30">
                      <p className="text-xs text-slate-400 animate-pulse">
                        {LOADING_MESSAGES[loadingMsgIndex]}
                      </p>
                      <div className="mt-2 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${((loadingMsgIndex + 1) / LOADING_MESSAGES.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Agent Info */}
              <div className="mt-4 p-4 rounded-xl bg-slate-800/30 border border-slate-700/30">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  Powered By
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}
                    />
                    <span className="text-xs text-slate-300">
                      Content Manager Agent
                    </span>
                    {isLoading && (
                      <span className="text-xs text-amber-400 ml-auto">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400/60 animate-pulse' : 'bg-slate-600'}`}
                    />
                    <span className="text-xs text-slate-500">
                      Trend Research Agent
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400/60 animate-pulse' : 'bg-slate-600'}`}
                    />
                    <span className="text-xs text-slate-500">
                      LinkedIn Content Agent
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400/60 animate-pulse' : 'bg-slate-600'}`}
                    />
                    <span className="text-xs text-slate-500">
                      Twitter/X Content Agent
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400/60 animate-pulse' : 'bg-slate-600'}`}
                    />
                    <span className="text-xs text-slate-500">
                      Instagram Content Agent
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Results Panel */}
            {displayData && (
              <div className="flex-1 min-w-0">
                {/* Tabs */}
                <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-1">
                  {TABS.map((tab) => {
                    const count = getTabCount(tab.id)
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${isActive ? 'bg-slate-700/80 text-white shadow-lg border border-slate-600/50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
                      >
                        {getTabIcon(tab.id)}
                        {tab.label}
                        {count !== null && count > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${isActive ? 'bg-blue-500/30 text-blue-300' : 'bg-slate-700 text-slate-400'}`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Tab Content */}
                <div>
                  {activeTab === 'overview' && (
                    <OverviewTab data={displayData} />
                  )}
                  {activeTab === 'linkedin' && (
                    <LinkedInTab
                      data={displayData}
                      copiedId={copiedId}
                      onCopy={handleCopy}
                    />
                  )}
                  {activeTab === 'twitter' && (
                    <TwitterTab
                      data={displayData}
                      copiedId={copiedId}
                      onCopy={handleCopy}
                    />
                  )}
                  {activeTab === 'instagram' && (
                    <InstagramTab
                      data={displayData}
                      copiedId={copiedId}
                      onCopy={handleCopy}
                    />
                  )}
                  {activeTab === 'trends' && (
                    <TrendsTab data={displayData} />
                  )}
                </div>
              </div>
            )}

            {/* Empty state when no data and sample off */}
            {!displayData && !isLoading && (
              <div className="hidden lg:flex flex-1 items-center justify-center">
                <div className="text-center p-12">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 border border-slate-700/50 flex items-center justify-center mx-auto mb-4">
                    <FiCalendar className="w-8 h-8 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-300 mb-2">
                    Your content calendar awaits
                  </h3>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Fill in your content brief and generate a full week of
                    social media posts for LinkedIn, Twitter/X, and
                    Instagram.
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    Or toggle &quot;Sample Data&quot; to preview the
                    dashboard.
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
