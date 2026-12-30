export interface ProfileOpening {
  readonly heading: string;
  readonly heroAlt: string;
  readonly artworkCredit: string;
  readonly replayLabel: string;
  readonly finalTitleLabel: string;
  readonly scrollLabel: string;
}

export interface ProfileMetadata {
  readonly title: string;
  readonly description: string;
  readonly author: string;
  readonly ogTitle: string;
  readonly ogLocale: string;
}

export type ProfileLocale = 'ko' | 'en';

export type ProfileIntroRoleId = 'educator' | 'developer' | 'artist' | 'entrepreneur';

export interface ProfileIntroRole {
  readonly id: ProfileIntroRoleId;
  readonly label: string;
  readonly verb: string;
  /** The word cut out like paper in the Hero sentence ("저는 [상상]합니다"). */
  readonly heroWord: string;
  /** Where the identity panel sends readers who want more on this role (a resume or an archive). */
  readonly link: ProfileIntroRoleLink;
  readonly fact: string;
  readonly imageAlt: string;
  readonly sceneFocus: string;
  readonly portraitFocus: string;
  readonly portraitZoom: number;
}

export interface ProfileIntroRoleLink {
  readonly label: string;
  readonly href: string;
}

export interface ProfileIntroContent {
  readonly name: string;
  readonly taglineSubject: string;
  readonly heroGreetingBefore: string;
  readonly heroGreetingAfter: string;
  readonly heroSentenceAfter: string;
  readonly verbSeparator: string;
  readonly finalVerbSeparator: string;
  readonly tabListLabel: string;
  readonly imageGroupLabel: string;
  readonly pauseLabel: string;
  readonly playLabel: string;
  readonly roles: readonly ProfileIntroRole[];
}

export type ProfileHistoryImageAsset = 'artclub' | 'chatbot' | 'gbsa' | 'reconlabs' | 'sesac' | 'yamangsolution';

export type ProfileHistoryIcon = 'database' | 'code' | 'briefcase' | 'book' | 'erp';

export type ProfileHistoryMedia =
  | { readonly type: 'image'; readonly asset: ProfileHistoryImageAsset; readonly focus?: string }
  | { readonly type: 'video'; readonly asset: 'design'; readonly focus?: string }
  | { readonly type: 'wordmark'; readonly text: string }
  | { readonly type: 'keyword'; readonly icon: ProfileHistoryIcon; readonly text: string }
  | { readonly type: 'placeholder' };

interface ProfileHistoryEntryBase {
  readonly id: string;
  readonly start: string;
  readonly end?: string;
  readonly title: string;
  readonly subtitle: string;
  readonly media: ProfileHistoryMedia;
  readonly href?: string;
}

export type ProfileHistoryEntry =
  | (ProfileHistoryEntryBase & { readonly kind: 'career' | 'course' })
  | (ProfileHistoryEntryBase & { readonly kind: 'work'; readonly href: string });

export interface ProfileHistoryStep {
  readonly id: string;
  readonly label: string;
  readonly entries: readonly ProfileHistoryEntry[];
}

export interface ProfileHistoryContent {
  readonly label: string;
  readonly presentLabel: string;
  readonly linkSuffix: string;
  readonly scrollLabel: string;
  readonly steps: readonly ProfileHistoryStep[];
}

export interface ProfileNavigationItem {
  readonly href: string;
  readonly label: string;
}

export interface ProfileSiteContent {
  readonly logoTexts: readonly { readonly text: string; readonly compactText: string }[];
  readonly navigation: readonly ProfileNavigationItem[];
  readonly languageNames: { readonly ko: string; readonly en: string };
  readonly closeLabel: string;
  readonly connect: {
    readonly title: string;
    readonly portfolioHref: string;
    readonly portfolioLabel: string;
    readonly portfolioActionLabel: string;
    /** The name printed large on the card, then the other-language name and nickname under it. */
    readonly name: string;
    readonly altName: string;
    readonly nickname: string;
    /** Shown only after the page loads, so the prerendered HTML carries no address to harvest. */
    readonly email: string;
    readonly emailHint: string;
    readonly linksLabel: string;
    readonly githubHref: string;
    readonly githubHandle: string;
    readonly githubHint: string;
    readonly threadsHref: string;
    readonly threadsHandle: string;
    readonly threadsHint: string;
  };
  readonly footer: {
    readonly text: string;
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly title: string;
    readonly inquiryTypeLabel: string;
    readonly inquiryTypes: readonly { readonly value: string; readonly label: string }[];
    readonly nameLabel: string;
    readonly namePlaceholder: string;
    readonly emailLabel: string;
    readonly emailPlaceholder: string;
    readonly subjectLabel: string;
    readonly subjectPlaceholder: string;
    readonly messageLabel: string;
    readonly messagePlaceholder: string;
    readonly cancelLabel: string;
    readonly submitLabel: string;
    readonly sendingLabel: string;
    readonly retryLabel: string;
    readonly loadFailedMessage: string;
    readonly inquiryTypeValidationMessage: string;
    readonly nameValidationMessage: string;
    readonly emailValidationMessage: string;
    readonly subjectValidationMessage: string;
    readonly messageValidationMessage: string;
    readonly successTitle: string;
    readonly successDescription: string;
    readonly sendFailedMessage: string;
    readonly directEmailLabel: string;
    readonly toEmail: string;
  };
}

export interface ProfileContent {
  readonly metadata: ProfileMetadata;
  readonly opening: ProfileOpening;
  readonly intro: ProfileIntroContent;
  readonly history: ProfileHistoryContent;
  readonly site: ProfileSiteContent;
}
