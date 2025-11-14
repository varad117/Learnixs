const languageData = {
  en: {
    pageTitle: "User Settings - LearnFlow",
    settings: "Settings",
    profile: "Profile",
    home: "Home",
    notifications: "Notifications",
    billing: "Billing",
    testResults: "Student Test Results",
    groupSessions: "Group Sessions",
    logout: "Logout",
    personalInfoTab: "Personal Info",
    appearanceTab: "Appearance",
    darkModeLabel: "Dark Mode",
  },
  hi: {
    pageTitle: "उपयोगकर्ता सेटिंग्स - लर्नफ्लो",
    settings: "सेटिंग्स",
    profile: "प्रोफ़ाइल",
    home: "होम",
    notifications: "सूचनाएं",
    billing: "बिलिंग",
    testResults: "छात्र परिणाम",
    groupSessions: "समूह सत्र",
    logout: "लॉग आउट",
    personalInfoTab: "व्यक्तिगत जानकारी",
    appearanceTab: "रूप",
    darkModeLabel: "डार्क मोड",
  },
  mr: {
    pageTitle: "वापरकर्ता सेटिंग्ज - लर्नफ्लो",
    settings: "सेटिंग्ज",
    profile: "प्रोफाइल",
    home: "होम",
    notifications: "सूचना",
    billing: "बिलिंग",
    testResults: "चाचणी निकाल",
    groupSessions: "समूह सत्रे",
    logout: "लॉग आउट",
    personalInfoTab: "वैयक्तिक माहिती",
    appearanceTab: "स्वरूप",
    darkModeLabel: "डार्क मोड",
  },
};

let currentLang = "en";

function setLanguage(lang) {
  currentLang = lang;
  document.querySelectorAll("[data-key]").forEach((el) => {
    const key = el.getAttribute("data-key");
    if (languageData[lang][key]) {
      el.textContent = languageData[lang][key];
    }
  });
  document.title = languageData[lang].pageTitle;
}

document.addEventListener("DOMContentLoaded", () => {
  setLanguage(currentLang);

  const darkToggle = document.getElementById("darkModeToggle");
  if (darkToggle) {
    darkToggle.addEventListener("change", (e) => {
      document.body.classList.toggle("dark-mode", e.target.checked);
    });
  }
});
