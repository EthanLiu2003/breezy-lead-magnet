import { BusinessInfo, GoogleReview, ToolkitResult, getTradeContext, getTradeLabel } from "./trades";

function getReviewSnippet(reviews: GoogleReview[]): string | null {
  // Pick the highest-rated, longest review
  const best = reviews
    .filter((r) => r.text.length > 20 && r.rating >= 4)
    .sort((a, b) => b.rating - a.rating || b.text.length - a.text.length)[0];
  if (!best) return null;
  const text = best.text.length > 120 ? best.text.slice(0, 117) + "..." : best.text;
  return text;
}

function getReviewAuthor(reviews: GoogleReview[]): string | null {
  const best = reviews.find((r) => r.text.length > 20 && r.rating >= 4);
  return best?.authorName || null;
}

function getNextMilestone(count: number): number {
  const milestones = [25, 50, 75, 100, 150, 200, 250, 300, 500];
  return milestones.find((m) => m > count) || count + 50;
}

export function generateToolkit(info: BusinessInfo): ToolkitResult {
  // Use custom trade context when available (for "other" trade type)
  const ctx = info.customTrade
    ? { services: info.customTrade.services, emergency: info.customTrade.emergency, seasonal: info.customTrade.seasonal }
    : getTradeContext(info.trade);
  const tradeLabel = info.customTrade?.label || getTradeLabel(info.trade);
  const firstName = info.ownerName.split(" ")[0];
  const g = info.googleData;

  // Build social proof snippets when Google data is available
  const ratingLine = g?.rating ? `rated ${g.rating} stars by ${g.reviewCount || ""} customers`.replace("by  customers", "by our customers") : "";
  const reviewSnippet = g?.reviews ? getReviewSnippet(g.reviews) : null;
  const reviewAuthor = g?.reviews ? getReviewAuthor(g.reviews) : null;
  const cityName = info.city || "our local community";

  return {
    businessInfo: info,

    voicemailScript: g?.rating
      ? `Hi, you've reached ${info.businessName}${info.city ? ` serving ${info.city} and surrounding areas` : ""}. We're ${ratingLine} and specialize in ${ctx.services}. We're currently helping another customer, but your call is important to us. Please leave your name, phone number, and a brief description of what you need, and we'll get back to you as soon as possible — usually within the hour. For ${ctx.emergency}, please text us at this number and we'll prioritize your request. Thanks for calling ${info.businessName}!`
      : `Hi, you've reached ${info.businessName}${info.city ? ` serving ${info.city} and surrounding areas` : ""}. We specialize in ${ctx.services}. We're currently helping another customer, but your call is important to us. Please leave your name, phone number, and a brief description of what you need, and we'll get back to you as soon as possible — usually within the hour. For ${ctx.emergency}, please text us at this number and we'll prioritize your request. Thanks for calling ${info.businessName}!`,

    afterHoursAutoReply: g?.rating && g.rating >= 4.5
      ? `Hi! Thanks for reaching out to ${info.businessName} — one of the top-rated ${tradeLabel.toLowerCase()}s in ${cityName}. We're currently closed for the day, but we got your message and will respond first thing in the morning. If this is an emergency involving ${ctx.emergency}, reply "URGENT" and we'll do our best to get back to you tonight. — ${firstName}`
      : `Hi! Thanks for reaching out to ${info.businessName}. We're currently closed for the day, but we got your message and will respond first thing in the morning. If this is an emergency involving ${ctx.emergency}, reply "URGENT" and we'll do our best to get back to you tonight. — ${firstName}`,

    onHoldMessage: reviewSnippet
      ? `Thanks for calling ${info.businessName}! We'll be with you in just a moment. While you wait — did you know we're ${ratingLine}? Here's what one of our customers said: "${reviewSnippet}" We're proud to serve ${cityName} with reliable, professional service. We'll be right with you.`
      : `Thanks for calling ${info.businessName}! We'll be with you in just a moment. While you wait — did you know we offer free estimates on all ${ctx.services}? We're proud to serve ${cityName} with reliable, professional service. We'll be right with you.`,

    newCustomerIntake: g?.rating
      ? `Hi [Customer Name], this is ${firstName} from ${info.businessName} — ${ratingLine} in ${cityName}. Thanks for reaching out! To get you scheduled as quickly as possible, could you let me know:\n\n1. What ${tradeLabel.toLowerCase()} service do you need?\n2. What's the best address for the job?\n3. Is there a preferred day/time that works for you?\n4. Any photos of the issue you can share?\n\nI'll get back to you with availability and a time estimate right away.`
      : `Hi [Customer Name], this is ${firstName} from ${info.businessName}. Thanks for reaching out! To get you scheduled as quickly as possible, could you let me know:\n\n1. What ${tradeLabel.toLowerCase()} service do you need?\n2. What's the best address for the job?\n3. Is there a preferred day/time that works for you?\n4. Any photos of the issue you can share?\n\nI'll get back to you with availability and a time estimate right away.`,

    quoteFollowUpDay1: reviewSnippet && reviewAuthor
      ? `Hi [Customer Name], it's ${firstName} from ${info.businessName}. I wanted to follow up on the estimate I sent over yesterday for your [project description]. Customers like ${reviewAuthor} trusted us with their ${tradeLabel.toLowerCase()} needs, and we'd love to earn your business too. Happy to answer any questions — just give me a call or text back!`
      : `Hi [Customer Name], it's ${firstName} from ${info.businessName}. I wanted to follow up on the estimate I sent over yesterday for your [project description]. Happy to answer any questions or walk through the details. Just give me a call or text back when you get a chance!`,

    quoteFollowUpDay3: reviewSnippet
      ? `Hi [Customer Name], just checking in on the estimate from ${info.businessName}. I know choosing the right ${tradeLabel.toLowerCase()} is a big decision. Here's what a recent customer said: "${reviewSnippet}" I'm happy to adjust the scope or discuss options that fit your budget. No pressure at all. — ${firstName}`
      : `Hi [Customer Name], just checking in on the estimate from ${info.businessName}. I know choosing the right ${tradeLabel.toLowerCase()} is a big decision — I'm happy to adjust the scope or discuss options that fit your budget. No pressure at all, just want to make sure you have everything you need. — ${firstName}`,

    quoteFollowUpDay7: g?.reviewCount
      ? `Hi [Customer Name], ${firstName} here from ${info.businessName}. I sent over an estimate about a week ago and wanted to make sure it didn't get lost in the shuffle. We've served ${g.reviewCount}+ customers in ${cityName} and would love to add you to that list. If you've decided to go another direction, no worries at all. If you're still thinking it over, I'm here to help!`
      : `Hi [Customer Name], ${firstName} here from ${info.businessName}. I sent over an estimate about a week ago and wanted to make sure it didn't get lost in the shuffle. If you've decided to go another direction, no worries at all — I appreciate you considering us. If you're still thinking it over, I'm here to help. Either way, wishing you the best!`,

    reviewRequestTemplate: g?.rating && g?.reviewCount
      ? `Hi [Customer Name]! ${firstName} from ${info.businessName} here. Thank you for choosing us for your recent ${tradeLabel.toLowerCase()} project — it was great working with you. We're currently at ${g.rating} stars with ${g.reviewCount} reviews — your feedback would help us reach ${getNextMilestone(g.reviewCount)}! If you have a minute, a Google review would mean the world to us. Here's the link: [Your Google Review Link]\n\nThank you so much!`
      : `Hi [Customer Name]! ${firstName} from ${info.businessName} here. Thank you for choosing us for your recent ${tradeLabel.toLowerCase()} project — it was great working with you. If you have a minute, a Google review would mean the world to us. It helps other homeowners in ${cityName} find reliable service. Here's the link: [Your Google Review Link]\n\nThank you so much!`,

    seasonalCheckIn: g?.reviewCount
      ? `Hi [Customer Name]! ${firstName} from ${info.businessName}. It's that time of year again — perfect time for a ${ctx.seasonal}. ${g.reviewCount}+ homeowners in ${cityName} trust us for exactly this kind of work. Since we've worked together before, I wanted to offer you priority scheduling. Would you like me to set something up? Just reply or give us a call!`
      : `Hi [Customer Name]! ${firstName} from ${info.businessName}. It's that time of year again — perfect time for a ${ctx.seasonal}. Since we've worked together before, I wanted to reach out first and offer you priority scheduling. Would you like me to set something up? Just reply or give us a call. Hope all is well!`,

    referralAskTemplate: g?.reviewCount
      ? `Hi [Customer Name], ${firstName} from ${info.businessName} here. I hope everything is still looking great from the work we did for you! Thanks to referrals from great customers like you, we've grown to ${g.reviewCount}+ reviews. If you know anyone who could use a reliable ${tradeLabel.toLowerCase()} in ${cityName}, we'd really appreciate the referral. Thank you for your support! — ${firstName}`
      : `Hi [Customer Name], ${firstName} from ${info.businessName} here. I hope everything is still looking great from the work we did for you! Quick question — if you know anyone who could use a reliable ${tradeLabel.toLowerCase()} in ${cityName}, we'd really appreciate the referral. Word of mouth from great customers like you is how we grow. Thank you for your support! — ${firstName}`,
  };
}
