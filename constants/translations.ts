export const TRANSLATIONS = {
  en: {
    nav: {
      feed: "Feed",
      materials: "Study Materials",
      groups: "Study Groups",
      qa: "Q&A Board",
      leaderboard: "Leaderboard",
      upload: "Upload",
      profile: "My Profile",
      logout: "Log Out",
      darkMode: "Dark Mode",
      lightMode: "Light Mode",
      langName: "Sinhala" // Switch to this
    },
    feed: {
      global: "Global Feed",
      hub: "Hub",
      trending: "Trending at",
      newNotes: "New Notes today",
      openRequests: "Open Requests",
      viewAll: "View All",
      postRequest: "Post Request",
      search: "Search calculus, history...",
      noMaterials: "No materials found.",
      quickAsk: "Quick Ask",
      hallOfFame: "Hall of Fame",
      aiSearch: "AI Search"
    },
    groups: {
      title: "Study Groups",
      subtitle: "Collaborate with peers, share resources, and study together.",
      create: "Create Group"
    },
    tools: {
      title: "Offline Tools",
      subtitle: "Useful utilities that run 100% offline.",
      imageToPdf: "Image to PDF",
      textToPdf: "Text to PDF",
      back: "Back to Tools"
    },
    qa: {
      title: "Q&A Board",
      subtitle: "Help others and earn Spark Points.",
      post: "Post Request",
      solved: "Solved",
      responses: "responses",
      typeHere: "Type your answer here..."
    },
    profile: {
      uploads: "My Uploads",
      saved: "Saved Materials",
      nextRank: "Next Rank",
      toGo: "pts to go",
      verified: "Verified",
      customize: "Customize Appearance",
      skins: "Unlockable Skins",
      yearReview: "Year in Review"
    },
    common: {
      save: "Save",
      saved: "Saved",
      flashcards: "Flashcards",
      studyBuddy: "Study Buddy",
      conceptMap: "Concept Map",
      regenerate: "Regenerate",
      back: "Back",
      cancel: "Cancel"
    },
    logout: {
      title: "Confirm Logout",
      message: "Are you sure you want to log out? Your session will end and you'll need to log in again.",
      warning: "Any unsaved progress will be lost.",
      confirm: "Log Out",
      cancel: "Cancel"
    }
  },
  si: {
    nav: {
      feed: "පුවරුව",
      materials: "පාඩම් සටහන්",
      groups: "කණ්ඩායම්",
      qa: "ප්‍රශ්න සහ පිළිතුරු",
      leaderboard: "ප්‍රමුඛ පුවරුව",
      upload: "උඩුගත කරන්න",
      profile: "මගේ ගිණුම",
      logout: "ඉවත් වන්න",
      darkMode: "අඳුරු තේමාව",
      lightMode: "ආලෝක තේමාව",
      langName: "English" // Switch to this
    },
    feed: {
      global: "පොදු පුවරුව",
      hub: "කේන්ද්‍රය",
      trending: "ජනප්‍රිය",
      newNotes: "අද අලුත් සටහන්",
      openRequests: "විවෘත ඉල්ලීම්",
      viewAll: "සියල්ල බලන්න",
      postRequest: "ඉල්ලීමක් කරන්න",
      search: "සොයන්න...",
      noMaterials: "සටහන් හමු නොවීය.",
      quickAsk: "ඉක්මන් ප්‍රශ්න",
      hallOfFame: "කීර්තිමත් ශාලාව",
      aiSearch: "AI සෙවුම"
    },
    groups: {
      title: "පාඩම් කණ්ඩායම්",
      subtitle: "මිතුරන් සමඟ එකතු වී සම්පත් බෙදාගන්න සහ පාඩම් කරන්න.",
      create: "කණ්ඩායමක් සාදන්න"
    },
    tools: {
      title: "මෙවලම්",
      subtitle: "අන්තර්ජාලය නොමැතිව භාවිතා කළ හැක.",
      imageToPdf: "රූප PDF බවට",
      textToPdf: "පෙළ PDF බවට",
      back: "ආපසු"
    },
    qa: {
      title: "ප්‍රශ්න පුවරුව",
      subtitle: "අන් අයට උදව් කර ලකුණු ලබාගන්න.",
      post: "ඉල්ලීමක් දමන්න",
      solved: "විසඳා ඇත",
      responses: "පිළිතුරු",
      typeHere: "ඔබේ පිළිතුර මෙහි ලියන්න..."
    },
    profile: {
      uploads: "මගේ උඩුගත කිරීම්",
      saved: "සුරැකි සටහන්",
      nextRank: "ඊළඟ මට්ටම",
      toGo: "තව ලකුණු",
      verified: "තහවුරු කළ සිසුවෙක්",
      customize: "පෙනුම වෙනස් කරන්න",
      skins: "තේමාවන්",
      yearReview: "වසරේ සමාලෝචනය"
    },
    common: {
      save: "සුරකින්න",
      saved: "සුරැකි",
      flashcards: "ෆ්ලෑෂ් කාඩ්පත්",
      studyBuddy: "Study Buddy",
      conceptMap: "සංකල්ප සිතියම",
      regenerate: "නැවත සකසන්න",
      back: "ආපසු",
      cancel: "අවලංගු කරන්න"
    },
    logout: {
      title: "ඉවත්වීම තහවුරු කරන්න",
      message: "ඔබට ඇත්තටම ඉවත් වීමට අවශ්‍යද? ඔබේ සැසිය අවසන් වන අතර නැවත ඇතුල් විය යුතුය.",
      warning: "සුරකින ලද්දේ නැති කිසිවක් අහිමි වේ.",
      confirm: "ඉවත් වන්න",
      cancel: "අවලංගු කරන්න"
    }
  }
};

export type Language = 'en' | 'si';
export type TranslationKeys = typeof TRANSLATIONS.en;
