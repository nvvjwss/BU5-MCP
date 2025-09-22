export type Resource = {
  uri: string;
  name: string;
  description: string;
  mimeType?: string;
};

export const BIGQUERY_RESOURCES: Resource[] = [
  {
    uri: "schema://dv360",
    name: "DV360 Schema",
    description: "Returns DV360 ads table schema (toolbox_mcp_ds.dv360_ads_GCS)",
    mimeType: "text/plain"
  },
  {
    uri: "schema://facebook",
    name: "Facebook Schema", 
    description: "Returns Facebook ads table schema (toolbox_mcp_ds.fb_ads_GCS)",
    mimeType: "text/plain"
  },
  {
    uri: "schema://google-ads",
    name: "Google Ads Schema",
    description: "Returns Google Ads table schema (toolbox_mcp_ds.google_ads_GCS)", 
    mimeType: "text/plain"
  },
  {
    uri: "schema://line-ads",
    name: "LINE Ads Schema",
    description: "Returns LINE ads table schema (toolbox_mcp_ds.line_ads_GCS)",
    mimeType: "text/plain"
  },
  {
    uri: "schema://tiktok",
    name: "TikTok Schema",
    description: "Returns TikTok ads table schema (toolbox_mcp_ds.tiktok_ads_GCS)",
    mimeType: "text/plain"
  },
  {
    uri: "schema://all-platforms",
    name: "All Platforms Overview",
    description: "Returns overview of all advertising platform tables",
    mimeType: "text/plain"
  }
];

export function getDv360Schema(): string {
  return `
DV360 Ads Table Schema (toolbox_mcp_ds.dv360_ads_GCS):

Date & Time:
- date (DATE): Date of the record
- month (STRING): Month value
- year (INT64): Year value

Advertiser Info:
- advertiser_name (STRING): Name of the advertiser
- advertiser_id (INT64): Unique advertiser identifier
- advertiser_currency (STRING): Currency used by advertiser
- partner_id (INT64): Partner identifier

Campaign Hierarchy:
- campaign_name (STRING): Campaign name
- campaign_id (INT64): Unique campaign identifier
- insertion_order (STRING): Insertion order name
- insertion_order_id (INT64): Unique insertion order identifier
- line_item (STRING): Line item name
- line_item_id (INT64): Unique line item identifier

Creative Info:
- creative_name (STRING): Creative asset name
- creative_id (STRING): Unique creative identifier

Performance Metrics:
- impressions (INT64): Number of impressions
- clicks (INT64): Number of clicks
- complete_view_video (INT64): Complete video views
- start_video (INT64): Video starts
- total_conversion (INT64): Total conversions

Financial Metrics:
- media_cost_advertiser_currency (FLOAT64): Media cost in advertiser currency
- total_media_cost_advertiser_currency (FLOAT64): Total media cost in advertiser currency
- profit_advertiser_currency (FLOAT64): Profit in advertiser currency
- profit_margin (FLOAT64): Profit margin percentage
- media_fee_advertiser_currency (FLOAT64): Media fee in advertiser currency
- revenue_advertiser_currency (FLOAT64): Revenue in advertiser currency
`.trim();
}

export function getFacebookSchema(): string {
  return `
Facebook Ads Table Schema (toolbox_mcp_ds.fb_ads_GCS):

Account Info:
- account_id (INT64): Facebook ad account ID
- account_name (STRING): Facebook ad account name

Campaign Hierarchy:
- campaign_name (STRING): Campaign name
- campaign_id (INT64): Unique campaign identifier
- adset_name (STRING): Ad set name
- adset_id (INT64): Unique ad set identifier
- ad_name (STRING): Individual ad name
- ad_id (INT64): Unique ad identifier
- objective (STRING): Campaign objective

Basic Performance:
- spend (FLOAT64): Amount spent
- impressions (INT64): Number of impressions
- reach (INT64): Number of unique users reached
- clicks (INT64): Number of clicks
- outbound_clicks (INT64): Clicks to external destinations
- frequency (FLOAT64): Average frequency
- estimated_ad_recallers (INT64): Estimated ad recall lift

Video Metrics:
- video_p25_watched_actions (INT64): 25% video completion actions
- video_p50_watched_actions (INT64): 50% video completion actions
- video_p75_watched_actions (INT64): 75% video completion actions
- video_p100_watched_actions (INT64): 100% video completion actions
- video_play_actions (INT64): Video play actions
- video_continuous_2_sec_watched_actions (INT64): 2-second continuous video watches
- video_thruplay_watched_actions (INT64): ThruPlay video watches

Conversion Data:
- conversions (STRING): Conversion data
- conversion_values (STRING): Conversion value data

Date Info:
- date_start (DATE): Start date of the reporting period
- date_stop (DATE): End date of the reporting period
- update_date (TIMESTAMP): Last update timestamp
`.trim();
}

export function getGoogleAdsSchema(): string {
  return `
Google Ads Table Schema (toolbox_mcp_ds.google_ads_GCS):

Date & Network:
- date (DATE): Date of the record
- ad_network_type (STRING): Type of ad network

Account Info:
- customer_name (STRING): Google Ads customer name
- customer_id (INT64): Unique customer identifier

Campaign Info:
- campaign_name (STRING): Campaign name
- campaign_id (INT64): Unique campaign identifier
- campaign_status (STRING): Campaign status
- advertising_channel_type (STRING): Channel type (Search, Display, etc.)

Basic Performance:
- cost (FLOAT64): Cost/spend amount
- impressions (INT64): Number of impressions
- clicks (INT64): Number of clicks
- interactions (INT64): Number of interactions
- conversions (FLOAT64): Number of conversions
- all_conversions (FLOAT64): All conversion types

Search Metrics:
- search_impression_share (FLOAT64): Search impression share percentage
- search_rank_lost_impression_share (FLOAT64): Impression share lost due to rank
- search_budget_lost_impression_share (FLOAT64): Impression share lost due to budget
- search_top_impression_share (FLOAT64): Top of page impression share
- search_absolute_top_impression_share (FLOAT64): Absolute top impression share

Video Metrics:
- video_views (INT64): Number of video views
- video_quartile_p25_rates (FLOAT64): 25% video completion rate
- video_quartile_p50_rates (FLOAT64): 50% video completion rate
- video_quartile_p75_rates (FLOAT64): 75% video completion rate
- video_quartile_p100_rates (FLOAT64): 100% video completion rate
`.trim();
}

export function getLineAdsSchema(): string {
  return `
LINE Ads Table Schema (toolbox_mcp_ds.line_ads_GCS):

Date & Account:
- day (DATE): Date of the record
- ad_account_name (STRING): LINE ad account name
- ad_account_id (STRING): LINE ad account ID

Campaign Hierarchy:
- campaign_name (STRING): Campaign name
- campaign_id (INT64): Unique campaign identifier
- campaign_objective (STRING): Campaign objective
- ad_group_name (STRING): Ad group name
- ad_group_id (INT64): Unique ad group identifier
- ad_name (STRING): Individual ad name
- ad_id (INT64): Unique ad identifier
- title (STRING): Ad title
- description (STRING): Ad description

Basic Performance:
- impressions (INT64): Number of impressions
- viewable_impressions (INT64): Viewable impressions
- clicks (INT64): Number of clicks
- cost (FLOAT64): Cost/spend amount
- currency (STRING): Currency type
- reach_estimated (INT64): Estimated reach
- frequency (FLOAT64): Frequency
- reach_start_date (TIMESTAMP): Reach period start
- reach_end_date (TIMESTAMP): Reach period end

E-commerce Conversions:
- cv_all (INT64): All conversions
- cv_product_details_viewed_all (INT64): Product detail views (all)
- cv_product_details_viewed (INT64): Product detail views
- cv_item_added_to_cart_all (INT64): Add to cart events (all)
- cv_item_added_to_cart (INT64): Add to cart events
- cv_checkout_started_all (INT64): Checkout started events (all)
- cv_checkout_started (INT64): Checkout started events
- cv_purchased_all (INT64): Purchase events (all)
- cv_purchased (INT64): Purchase events
- cv_value_purchased (INT64): Purchase value

Lead Generation:
- cv_lead_generated_all (INT64): Lead generation events (all)
- cv_lead_generated (INT64): Lead generation events
- cv_reservation_completed_all (INT64): Reservation completed (all)
- cv_reservation_completed (INT64): Reservation completed
- cv_signup_completed_all (INT64): Signup completed (all)
- cv_signup_completed (INT64): Signup completed

Tracking:
- cv_line_tag_clicks (INT64): LINE tag clicks
- cv_conversions (INT64): Conversions
- cv_api (INT64): API conversions
- cv_line_tag_+_cv_api (INT64): Combined LINE tag and API conversions

Video Metrics:
- video_starts (INT64): Video starts
- video_viewed_for_at_least_three_seconds (INT64): 3+ second video views
- video_25%_watched (INT64): 25% video completion
- video_50%_watched (INT64): 50% video completion
- video_75%_watched (INT64): 75% video completion
- video_95%_watched (INT64): 95% video completion
- video_100%_watched (INT64): 100% video completion

App Events:
- installs_clicks (INT64): App installs from clicks
- installs_all (INT64): All app installs
- installs_views (INT64): App installs from views
- installs_clicks_and_views (INT64): Combined install attributions
- open_all (INT64): All app opens
- open_events_clicks (INT64): App opens from clicks
- open (INT64): App opens

User Journey Events:
- view_home_screen_all (INT64): Home screen views (all)
- view_home_screen (INT64): Home screen views
- category_view_all (INT64): Category views (all)
- category_view (INT64): Category views
- view_product_all (INT64): Product views (all)
- view_product (INT64): Product views
- search_all (INT64): Search events (all)
- search (INT64): Search events
- add-to-cart_all (INT64): Add to cart (all)
- add-to-cart (INT64): Add to cart
- purchase_all (INT64): Purchases (all)
- purchase (INT64): Purchases

Gaming Events:
- level_achieved_all (INT64): Level achievements (all)
- level_achieved (INT64): Level achievements
- tutorial_complete_all (INT64): Tutorial completions (all)
- tutorial_complete (INT64): Tutorial completions
`.trim();
}

export function getTiktokSchema(): string {
  return `
TikTok Ads Table Schema (toolbox_mcp_ds.tiktok_ads_GCS):

Date & Account:
- stat_time_day (DATE): Statistics date
- advertiser_name (STRING): TikTok advertiser name
- advertiser_id (INT64): Unique advertiser identifier

Campaign Hierarchy:
- campaign_name (STRING): Campaign name
- campaign_id (INT64): Unique campaign identifier
- adgroup_name (STRING): Ad group name
- adgroup_id (INT64): Unique ad group identifier
- adgroup_download_url (STRING): Ad group download URL
- ad_name (STRING): Individual ad name
- ad_id (INT64): Unique ad identifier
- ad_text (STRING): Ad text content
- ad_url (STRING): Ad URL
- profile_image (STRING): Profile image URL
- objective_type (STRING): Campaign objective type

Basic Performance:
- spend (FLOAT64): Amount spent
- impressions (INT64): Number of impressions
- reach (INT64): Number of unique users reached
- clicks (INT64): Number of clicks
- engagements (INT64): Total engagements
- engaged_view (INT64): Engaged views
- engaged_view_15s (INT64): 15-second engaged views
- button_click (INT64): Button clicks
- anchor_clicks (INT64): Anchor link clicks

Video Metrics:
- video_play_actions (INT64): Video play actions
- video_watched_2s (INT64): 2-second video views
- video_watched_6s (INT64): 6-second video views
- video_views_p25 (INT64): 25% video completion
- video_views_p50 (INT64): 50% video completion
- video_views_p75 (INT64): 75% video completion
- video_views_p100 (INT64): 100% video completion

App & Lead Conversions:
- conversion (INT64): Total conversions
- app_install (INT64): App installations
- form (INT64): Form submissions
- onsite_form (INT64): Onsite form submissions
- follows (INT64): Profile follows
- registration (INT64): User registrations
- user_registration (INT64): User registrations
- online_consult (INT64): Online consultations
- total_sales_lead (INT64): Total sales leads

E-commerce Events:
- on_web_add_to_wishlist (INT64): Add to wishlist events
- web_event_add_to_cart (INT64): Add to cart events
- download_start (INT64): Download starts
- page_event_search (INT64): Page search events
- total_landing_page_view (INT64): Landing page views
- initiate_checkout (INT64): Checkout initiations
- complete_payment (INT64): Payment completions
- on_web_order (INT64): Web orders
- view_content (INT64): Content views
- page_content_view_events (INT64): Page content view events
- on_web_subscribe (INT64): Web subscriptions
- product_details_page_browse (INT64): Product detail page browsing

Onsite Tracking with Values:
- onsite_initiate_checkout_count (INT64): Onsite checkout initiations
- onsite_initiate_checkout_count_rate (FLOAT64): Onsite checkout initiation rate
- total_onsite_initiate_checkout_count_value (FLOAT64): Total onsite checkout value
- value_per_onsite_initiate_checkout_count (FLOAT64): Value per checkout initiation
- onsite_on_web_cart (INT64): Onsite cart additions
- onsite_on_web_cart_rate (FLOAT64): Onsite cart addition rate
- total_onsite_on_web_cart_value (FLOAT64): Total onsite cart value
- value_per_onsite_on_web_cart (FLOAT64): Value per cart addition
- onsite_shopping (INT64): Onsite shopping events
- total_onsite_shopping_value (FLOAT64): Total onsite shopping value
`.trim();
}

export function getAllPlatformsOverview(): string {
  return `
Advertising Platform Tables Overview (toolbox_mcp_ds):

1. DV360 (Display & Video 360) - dv360_ads_GCS
   • 25 columns total
   • Focus: Programmatic advertising with detailed campaign hierarchy
   • Key metrics: Media costs, profit margins, video completion rates
   • Financial tracking: Revenue, profit, media fees in advertiser currency

2. Facebook/Meta Ads - fb_ads_GCS
   • 28 columns total
   • Focus: Social media advertising with detailed video metrics
   • Key metrics: Reach, frequency, video engagement, ThruPlay
   • Special features: Estimated ad recall, outbound clicks tracking

3. Google Ads - google_ads_GCS
   • 24 columns total
   • Focus: Search and display advertising with impression share data
   • Key metrics: Search impression shares, video quartile rates
   • Channel types: Search, Display, Video, Shopping

4. LINE Ads - line_ads_GCS
   • 68 columns total (most comprehensive)
   • Focus: Asian market with extensive e-commerce and app tracking
   • Key metrics: Detailed conversion funnel, app events, gaming metrics
   • Special features: Extensive product journey tracking, gaming events

5. TikTok Ads - tiktok_ads_GCS
   • 55 columns total
   • Focus: Short-form video advertising with engagement metrics
   • Key metrics: Video completion rates, engagement actions, onsite tracking
   • Special features: Detailed onsite conversion values and rates

Common Metrics Across Platforms:
- Basic: impressions, clicks, cost/spend
- Video: completion rates at various thresholds
- Conversions: platform-specific conversion tracking
- Hierarchy: campaign > adgroup/adset > ad structure

Note: All tables expire on 2025-10-27 (temporary tables)
`.trim();
}

// Resource handler mapping
export const resourceHandlers = {
  "schema://dv360": getDv360Schema,
  "schema://facebook": getFacebookSchema,
  "schema://google-ads": getGoogleAdsSchema,
  "schema://line-ads": getLineAdsSchema,
  "schema://tiktok": getTiktokSchema,
  "schema://all-platforms": getAllPlatformsOverview
};