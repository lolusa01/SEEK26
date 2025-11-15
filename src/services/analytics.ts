import { posthog } from "./posthog";

/**
 * Analytics service for tracking user events with PostHog
 */
class AnalyticsService {
  /**
   * Identify the current user
   */
  async identify(userId: string, properties?: Record<string, any>) {
    try {
      await posthog.identify(userId, properties);
    } catch (error) {
      if (__DEV__) {
        console.warn("Analytics identify error:", error);
      }
    }
  }

  /**
   * Track a custom event
   */
  async track(eventName: string, properties?: Record<string, any>) {
    try {
      await posthog.capture(eventName, properties);
    } catch (error) {
      if (__DEV__) {
        console.warn("Analytics track error:", error);
      }
    }
  }

  /**
   * Reset the user identity (e.g., on logout)
   */
  async reset() {
    try {
      await posthog.reset();
    } catch (error) {
      if (__DEV__) {
        console.warn("Analytics reset error:", error);
      }
    }
  }

  // Devotional Events
  devotionalViewed(devotionalId: string, day: number, title: string) {
    this.track("devotional_viewed", {
      devotional_id: devotionalId,
      day,
      title,
    });
  }

  devotionalCompleted(devotionalId: string, day: number, timeSpent: number) {
    this.track("devotional_completed", {
      devotional_id: devotionalId,
      day,
      time_spent_seconds: timeSpent,
    });
  }

  // Prayer Call Events
  prayerCallStarted(callId: string, title: string, mediaType: "audio" | "video") {
    this.track("prayer_call_started", {
      call_id: callId,
      title,
      media_type: mediaType,
    });
  }

  prayerCallCompleted(callId: string, duration: number, completionRate: number) {
    this.track("prayer_call_completed", {
      call_id: callId,
      duration_seconds: duration,
      completion_rate: completionRate,
    });
  }

  // Journal Events
  journalEntryCreated(devotionalId: string, contentLength: number) {
    this.track("journal_entry_created", {
      devotional_id: devotionalId,
      content_length: contentLength,
    });
  }

  journalEntryUpdated(entryId: string, contentLength: number) {
    this.track("journal_entry_updated", {
      entry_id: entryId,
      content_length: contentLength,
    });
  }

  journalEntryDeleted(entryId: string) {
    this.track("journal_entry_deleted", {
      entry_id: entryId,
    });
  }

  // Resource Events
  resourceViewed(resourceId: string, title: string, type: string) {
    this.track("resource_viewed", {
      resource_id: resourceId,
      title,
      type,
    });
  }

  resourceDownloaded(resourceId: string, title: string) {
    this.track("resource_downloaded", {
      resource_id: resourceId,
      title,
    });
  }

  // Fast Events
  fastStarted(protocol: string, startDate: string) {
    this.track("fast_started", {
      protocol,
      start_date: startDate,
    });
  }

  fastDayCompleted(day: number, protocol: string) {
    this.track("fast_day_completed", {
      day,
      protocol,
    });
  }

  // Streak Events
  streakUpdated(currentStreak: number, longestStreak: number) {
    this.track("streak_updated", {
      current_streak: currentStreak,
      longest_streak: longestStreak,
    });
  }

  // Auth Events
  userSignedUp(method: string) {
    this.track("user_signed_up", {
      method,
    });
  }

  userSignedIn(method: string) {
    this.track("user_signed_in", {
      method,
    });
  }

  userSignedOut() {
    this.track("user_signed_out");
  }

  // Onboarding Events
  onboardingStarted() {
    this.track("onboarding_started");
  }

  onboardingCompleted() {
    this.track("onboarding_completed");
  }

  onboardingStepCompleted(step: string) {
    this.track("onboarding_step_completed", {
      step,
    });
  }
}

export const analytics = new AnalyticsService();
