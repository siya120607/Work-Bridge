import type { ApplicationStatus, JobCategory, SupportedLanguage } from '../types';

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroListenGuide: string;
  workerHighlightTitle: string;
  workerHighlightDesc: string;
  employerHighlightTitle: string;
  employerHighlightDesc: string;
  languageLabel: string;
  signUp: string;
  login: string;
  logout: string;
  createAccount: string;
  welcomeBack: string;
  fullName: string;
  fullNamePlaceholder: string;
  username: string;
  usernamePlaceholder: string;
  mobileNumber: string;
  mobilePlaceholder: string;
  city: string;
  cityPlaceholder: string;
  accountType: string;
  roleWorker: string;
  roleEmployer: string;
  roleWorkerDesc: string;
  roleEmployerDesc: string;
  password: string;
  confirmPassword: string;
  passwordPlaceholder: string;
  submitSignUp: string;
  submitLogin: string;
  switchToLogin: string;
  switchToSignUp: string;
  otpTitle: string;
  otpDemoBanner: string;
  otpCodeDisplayLabel: string;
  otpInputLabel: string;
  otpInputPlaceholder: string;
  otpVerifyButton: string;
  otpResendButton: string;
  otpExpiresIn: string;
  otpBackToLogin: string;
  // Navigation
  navFindWork: string;
  navMyApplications: string;
  navPostVoice: string;
  navActiveJobs: string;
  navNotifications: string;
  // Voice Hub
  voiceSpeakTitleWorker: string;
  voiceSpeakTitleEmployer: string;
  voiceStartMic: string;
  voiceStopMic: string;
  voiceRecording: string;
  voiceTapExample: string;
  voiceTranscriptLabel: string;
  voicePlaceholderWorker: string;
  voicePlaceholderEmployer: string;
  voiceWisprHint: string;
  voiceRetry: string;
  voiceUnsupported: string;
  voiceMicDenied: string;
  voiceSearchBtn: string;
  voiceExtractBtn: string;
  voiceProcessing: string;
  workerExamplePhrase: string;
  employerExamplePhrase: string;
  // TTS
  listen: string;
  stopListening: string;
  // Worker Dashboard
  welcomeGreeting: string;
  workerSubtitle: string;
  availableJobs: string;
  filterLocation: string;
  filterAllCategories: string;
  filterAnyDate: string;
  filterToday: string;
  filterTomorrow: string;
  filterThisWeek: string;
  clearFilters: string;
  noJobsFound: string;
  noJobsFoundHint: string;
  perDay: string;
  workersNeeded: string;
  confirmedLabel: string;
  vacanciesLeft: string;
  postedBy: string;
  applyNow: string;
  applying: string;
  appliedPending: string;
  applicationAccepted: string;
  applicationRejected: string;
  jobFilled: string;
  myApplicationsTitle: string;
  noApplicationsYet: string;
  noApplicationsHint: string;
  appliedOn: string;
  employerContact: string;
  // Employer Dashboard
  employerSubtitle: string;
  confirmJobTitle: string;
  confirmJobSubtitle: string;
  missingFieldsWarning: string;
  fieldCategory: string;
  fieldJobTitle: string;
  fieldDescription: string;
  fieldWorkersRequired: string;
  fieldLocation: string;
  fieldWorkDate: string;
  fieldStartTime: string;
  fieldEndTime: string;
  fieldDailyWage: string;
  publishJobBtn: string;
  publishingJob: string;
  cancelEdit: string;
  jobPublishedSuccess: string;
  activeJobsTitle: string;
  noEmployerJobsYet: string;
  noEmployerJobsHint: string;
  totalVacancies: string;
  applicationsReceived: string;
  confirmedWorkers: string;
  remainingSlots: string;
  applicantsHeading: string;
  noApplicantsYet: string;
  acceptBtn: string;
  rejectBtn: string;
  closeJobBtn: string;
  reopenJobBtn: string;
  jobStatusOpen: string;
  jobStatusFilled: string;
  jobStatusClosed: string;
  // Notifications
  notificationsTitle: string;
  markAllRead: string;
  markRead: string;
  unreadLabel: string;
  noNotifications: string;
  noNotificationsHint: string;
  // Categories & Statuses
  categories: Record<JobCategory, string>;
  statuses: Record<ApplicationStatus, string>;
  // Settings & Delete Account
  navSettings: string;
  settingsTitle: string;
  profileDetailsTitle: string;
  privacyNoteTitle: string;
  privacyNoteBody: string;
  deleteAccountSectionTitle: string;
  deleteAccountSectionDesc: string;
  deleteAccountBtn: string;
  deleteAccountWarning: string;
  deleteConfirmPasswordLabel: string;
  deleteConfirmKeywordLabel: string;
  deleteConfirmKeywordPlaceholder: string;
  deleteFinalBtn: string;
  deletingAccountBtn: string;
  accountDeletedBanner: string;
  // Validation
  validationPasswordMismatch: string;
  validationRequiredFields: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    brandName: 'WorkBridge',
    tagline: 'Speak. Connect. Work.',
    heroTitle: 'Find daily work or hire a crew just by speaking.',
    heroSubtitle:
      'Built for farmers, contractors, shop owners, and daily-wage workers across India. Speak naturally in English, Hindi, or Kannada—no long forms required.',
    heroListenGuide: 'Listen to how it works',
    workerHighlightTitle: 'For Daily-Wage Workers',
    workerHighlightDesc: 'Tap the microphone, say your city and kind of work, and apply to verified daily openings in one tap.',
    employerHighlightTitle: 'For Farmers & Contractors',
    employerHighlightDesc: 'Speak how many hands you need, the date, and daily wage. Review once and publish immediately.',
    languageLabel: 'Language',
    signUp: 'Sign Up',
    login: 'Login',
    logout: 'Sign Out',
    createAccount: 'Create your WorkBridge account',
    welcomeBack: 'Sign in to WorkBridge',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Ramesh Gowda',
    username: 'Unique Username',
    usernamePlaceholder: 'e.g. ramesh_mysuru',
    mobileNumber: 'Mobile Number',
    mobilePlaceholder: '10-digit mobile number',
    city: 'City / Town',
    cityPlaceholder: 'e.g. Mysuru',
    accountType: 'Account Type',
    roleWorker: 'Worker',
    roleEmployer: 'Employer',
    roleWorkerDesc: 'Find daily-wage work',
    roleEmployerDesc: 'Hire workers by voice',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    passwordPlaceholder: 'At least 6 characters',
    submitSignUp: 'Continue with Demo OTP',
    submitLogin: 'Login to Dashboard',
    switchToLogin: 'Already registered? Login',
    switchToSignUp: 'New to WorkBridge? Create an account',
    otpTitle: 'Demo OTP Verification',
    otpDemoBanner:
      'Prototype Demo Mode: No real SMS is sent. Use the 6-digit demo verification code below to verify your account.',
    otpCodeDisplayLabel: 'Your Demo Verification Code',
    otpInputLabel: 'Enter 6-digit OTP',
    otpInputPlaceholder: '6-digit code',
    otpVerifyButton: 'Verify & Enter WorkBridge',
    otpResendButton: 'Resend Demo OTP',
    otpExpiresIn: 'Expires in',
    otpBackToLogin: 'Back to Login',
    navFindWork: 'Find Work',
    navMyApplications: 'My Applications',
    navPostVoice: 'Post via Voice',
    navActiveJobs: 'Active Jobs',
    navNotifications: 'Notifications',
    voiceSpeakTitleWorker: 'Speak to Find Work',
    voiceSpeakTitleEmployer: 'Speak to Hire Workers',
    voiceStartMic: 'Tap to Speak',
    voiceStopMic: 'Stop Recording',
    voiceRecording: 'Listening... Speak clearly',
    voiceTapExample: 'Try this example phrase',
    voiceTranscriptLabel: 'Recognized or Typed Request (Editable)',
    voicePlaceholderWorker: 'Say or type: "I am in Mysuru and I need a farm job."',
    voicePlaceholderEmployer:
      'Say or type: "I need 15 workers for harvesting tomorrow in Mysuru. I can pay 600 rupees per person per day."',
    voiceWisprHint: 'Supports browser microphone, Wispr Flow voice keyboard dictation, or manual typing.',
    voiceRetry: 'Clear & Retry',
    voiceUnsupported: 'Browser speech recognition is unavailable here. Use Wispr Flow voice keyboard or type below.',
    voiceMicDenied: 'Microphone permission was denied. Allow mic access or type below.',
    voiceSearchBtn: 'Search Matching Jobs',
    voiceExtractBtn: 'Extract Job Details',
    voiceProcessing: 'Processing...',
    workerExamplePhrase: 'I am in Mysuru and I need a farm job.',
    employerExamplePhrase: 'I need 15 workers for harvesting tomorrow in Mysuru. I can pay 600 rupees per person per day.',
    listen: 'Listen',
    stopListening: 'Stop',
    welcomeGreeting: 'Namaste',
    workerSubtitle: 'Tap the microphone to search open daily-wage jobs near you, or browse below.',
    availableJobs: 'Available Jobs',
    filterLocation: 'City / Location',
    filterAllCategories: 'All Work Types',
    filterAnyDate: 'Any Date',
    filterToday: 'Today',
    filterTomorrow: 'Tomorrow',
    filterThisWeek: 'This Week',
    clearFilters: 'Show All Jobs',
    noJobsFound: 'No matching jobs found right now.',
    noJobsFoundHint: 'Try clearing the location filter or speaking a broader search.',
    perDay: 'per day',
    workersNeeded: 'Needed',
    confirmedLabel: 'Confirmed',
    vacanciesLeft: 'Open slots',
    postedBy: 'Employer',
    applyNow: 'Apply for This Job',
    applying: 'Applying...',
    appliedPending: 'Applied · Pending',
    applicationAccepted: 'Accepted',
    applicationRejected: 'Not Selected',
    jobFilled: 'All Slots Filled',
    myApplicationsTitle: 'My Applications',
    noApplicationsYet: 'You have not applied to any jobs yet.',
    noApplicationsHint: 'Find open work in your city and tap Apply to send your request to the employer.',
    appliedOn: 'Applied',
    employerContact: 'Employer Contact',
    employerSubtitle: 'Speak naturally about the workers you need—we prepare the job card for your review.',
    confirmJobTitle: 'Review & Confirm Job Posting',
    confirmJobSubtitle: 'Check every detail extracted from your voice before publishing to workers.',
    missingFieldsWarning: 'Please fill in the highlighted missing fields before publishing.',
    fieldCategory: 'Work Category',
    fieldJobTitle: 'Job Title',
    fieldDescription: 'Work Description',
    fieldWorkersRequired: 'Workers Required',
    fieldLocation: 'Work Location (City/Village)',
    fieldWorkDate: 'Work Date',
    fieldStartTime: 'Start Time',
    fieldEndTime: 'End Time',
    fieldDailyWage: 'Daily Wage (₹ per person)',
    publishJobBtn: 'Confirm & Publish Job',
    publishingJob: 'Publishing...',
    cancelEdit: 'Discard',
    jobPublishedSuccess: 'Job published successfully! Workers can now see and apply to it.',
    activeJobsTitle: 'Active Jobs & Applicants',
    noEmployerJobsYet: 'You have not posted any jobs yet.',
    noEmployerJobsHint: 'Tap the microphone above and describe the crew you want to hire.',
    totalVacancies: 'Total Vacancies',
    applicationsReceived: 'Applications Received',
    confirmedWorkers: 'Confirmed Workers',
    remainingSlots: 'Remaining Slots',
    applicantsHeading: 'Applicants',
    noApplicantsYet: 'No workers have applied yet.',
    acceptBtn: 'Accept',
    rejectBtn: 'Reject',
    closeJobBtn: 'Close Job',
    reopenJobBtn: 'Reopen Job',
    jobStatusOpen: 'Open',
    jobStatusFilled: 'Filled',
    jobStatusClosed: 'Closed',
    notificationsTitle: 'Notifications',
    markAllRead: 'Mark All Read',
    markRead: 'Mark Read',
    unreadLabel: 'Unread',
    noNotifications: 'No notifications yet.',
    noNotificationsHint: 'Updates about applications and job postings appear here automatically.',
    categories: {
      agriculture: 'Agriculture & Farming',
      construction: 'Construction & Masonry',
      shop_helper: 'Shop & Store Helper',
      loading_transport: 'Loading & Transport',
      cleaning_maintenance: 'Cleaning & Maintenance',
      general_labour: 'General Daily Labour',
    },
    statuses: {
      pending: 'Pending',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
    navSettings: 'Settings',
    settingsTitle: 'Profile & Settings',
    profileDetailsTitle: 'Your verified WorkBridge account details',
    privacyNoteTitle: 'Voice & Personal Data Privacy',
    privacyNoteBody:
      'Speech transcripts are processed only for your active request and are not saved after your session or account deletion.',
    deleteAccountSectionTitle: 'Delete Account',
    deleteAccountSectionDesc:
      'Permanently delete your WorkBridge account and erase all personal details, jobs, applications, notifications, and session data.',
    deleteAccountBtn: 'Delete Account',
    deleteAccountWarning:
      'Are you sure you want to permanently delete your WorkBridge account? All your personal information, jobs, applications and associated data will be permanently deleted. This action cannot be undone.',
    deleteConfirmPasswordLabel: 'Enter your current password',
    deleteConfirmKeywordLabel: 'Type DELETE to confirm',
    deleteConfirmKeywordPlaceholder: 'DELETE',
    deleteFinalBtn: 'Delete My Account',
    deletingAccountBtn: 'Deleting Account...',
    accountDeletedBanner:
      'Your account and all associated personal information and activity data have been permanently deleted from WorkBridge.',
    validationPasswordMismatch: 'Password and Confirm Password do not match.',
    validationRequiredFields: 'Please fill in all required fields.',
  },
  hi: {
    brandName: 'WorkBridge',
    tagline: 'बोलें. जुड़ें. काम करें.',
    heroTitle: 'सिर्फ बोलकर रोज़गार खोजें या मजदूरों की टीम रखें।',
    heroSubtitle:
      'भारत के किसानों, ठेकेदारों, दुकानदारों और दिहाड़ी मजदूरों के लिए। अंग्रेजी, हिंदी या कन्नड़ में बोलें—बिना लंबे फॉर्म भरे।',
    heroListenGuide: 'यह कैसे काम करता है सुनें',
    workerHighlightTitle: 'दिहाड़ी मजदूरों के लिए',
    workerHighlightDesc: 'माइक दबाएं, अपना शहर और काम बताएं, और एक क्लिक में उपलब्ध काम के लिए आवेदन करें।',
    employerHighlightTitle: 'किसानों और ठेकेदारों के लिए',
    employerHighlightDesc: 'बोलकर बताएं कितने मजदूर चाहिए, तारीख और दिहाड़ी क्या होगी। जांचकर तुरंत पोस्ट करें।',
    languageLabel: 'भाषा',
    signUp: 'नया खाता',
    login: 'लॉगिन',
    logout: 'लॉगआउट',
    createAccount: 'अपना WorkBridge खाता बनाएं',
    welcomeBack: 'WorkBridge में लॉगिन करें',
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'जैसे: रमेश कुमार',
    username: 'यूनिक यूज़रनेम',
    usernamePlaceholder: 'जैसे: ramesh_mysuru',
    mobileNumber: 'मोबाइल नंबर',
    mobilePlaceholder: '10 अंकों का मोबाइल नंबर',
    city: 'शहर / कस्बा',
    cityPlaceholder: 'जैसे: मैसूर',
    accountType: 'खाते का प्रकार',
    roleWorker: 'मजदूर (Worker)',
    roleEmployer: 'नियोक्ता (Employer)',
    roleWorkerDesc: 'रोज़ का काम खोजें',
    roleEmployerDesc: 'बोलकर मजदूर रखें',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    submitSignUp: 'डेमो OTP के साथ आगे बढ़ें',
    submitLogin: 'डैशबोर्ड में लॉगिन करें',
    switchToLogin: 'पहले से खाता है? लॉगिन करें',
    switchToSignUp: 'नए हैं? नया खाता बनाएं',
    otpTitle: 'डेमो OTP सत्यापन',
    otpDemoBanner:
      'प्रोटोटाइप डेमो मोड: कोई असली SMS नहीं भेजा जाता। सत्यापन के लिए नीचे दिया 6 अंकों का डेमो कोड दर्ज करें।',
    otpCodeDisplayLabel: 'आपका डेमो सत्यापन कोड',
    otpInputLabel: '6 अंकों का OTP दर्ज करें',
    otpInputPlaceholder: '6 अंकों का कोड',
    otpVerifyButton: 'सत्यापित करें और आगे बढ़ें',
    otpResendButton: 'नया डेमो OTP भेजें',
    otpExpiresIn: 'समाप्ति समय',
    otpBackToLogin: 'लॉगिन पर वापस जाएं',
    navFindWork: 'काम खोजें',
    navMyApplications: 'मेरे आवेदन',
    navPostVoice: 'बोलकर काम डालें',
    navActiveJobs: 'सक्रिय काम',
    navNotifications: 'सूचनाएं',
    voiceSpeakTitleWorker: 'काम खोजने के लिए बोलें',
    voiceSpeakTitleEmployer: 'मजदूर रखने के लिए बोलें',
    voiceStartMic: 'बोलने के लिए दबाएं',
    voiceStopMic: 'रिकॉर्डिंग रोकें',
    voiceRecording: 'सुन रहे हैं... स्पष्ट बोलें',
    voiceTapExample: 'उदाहरण आज़माएं',
    voiceTranscriptLabel: 'पहचाना या लिखा गया संदेश (संपादन योग्य)',
    voicePlaceholderWorker: 'बोलें या लिखें: "मैं मैसूर में हूँ और मुझे खेती का काम चाहिए।"',
    voicePlaceholderEmployer:
      'बोलें या लिखें: "मुझे कल मैसूर में फसल काटने के लिए 15 मजदूर चाहिए। मैं प्रतिदिन 600 रुपये दूँगा।"',
    voiceWisprHint: 'ब्राउज़र माइक, Wispr Flow वॉइस कीबोर्ड या टाइपिंग सभी समर्थित हैं।',
    voiceRetry: 'साफ करें और फिर बोलें',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। Wispr Flow या नीचे टाइपिंग का उपयोग करें।',
    voiceMicDenied: 'माइक की अनुमति नहीं मिली। अनुमति दें या नीचे टाइप करें।',
    voiceSearchBtn: 'मिलते-जुलते काम खोजें',
    voiceExtractBtn: 'काम का विवरण निकालें',
    voiceProcessing: 'प्रोसेस हो रहा है...',
    workerExamplePhrase: 'मैं मैसूर में हूँ और मुझे खेती का काम चाहिए।',
    employerExamplePhrase: 'मुझे कल मैसूर में फसल काटने के लिए 15 मजदूर चाहिए। मैं प्रतिदिन 600 रुपये दूँगा।',
    listen: 'सुनें',
    stopListening: 'रोकें',
    welcomeGreeting: 'नमस्ते',
    workerSubtitle: 'अपने पास का काम खोजने के लिए माइक दबाएं या नीचे सूची देखें।',
    availableJobs: 'उपलब्ध काम',
    filterLocation: 'शहर / स्थान',
    filterAllCategories: 'सभी प्रकार के काम',
    filterAnyDate: 'कोई भी तारीख',
    filterToday: 'आज',
    filterTomorrow: 'कल',
    filterThisWeek: 'इस सप्ताह',
    clearFilters: 'सभी काम दिखाएं',
    noJobsFound: 'अभी कोई मिलता-जुलता काम नहीं मिला।',
    noJobsFoundHint: 'शहर का फ़िल्टर हटाकर देखें या दोबारा बोलें।',
    perDay: 'प्रति दिन',
    workersNeeded: 'चाहिए',
    confirmedLabel: 'पक्के मजदूर',
    vacanciesLeft: 'बाकी जगह',
    postedBy: 'नियोक्ता',
    applyNow: 'काम के लिए आवेदन करें',
    applying: 'आवेदन हो रहा है...',
    appliedPending: 'आवेदन भेजा · प्रतीक्षारत',
    applicationAccepted: 'स्वीकृत',
    applicationRejected: 'अस्वीकृत',
    jobFilled: 'सभी जगह भर गईं',
    myApplicationsTitle: 'मेरे आवेदन',
    noApplicationsYet: 'आपने अभी तक किसी काम के लिए आवेदन नहीं किया है।',
    noApplicationsHint: 'अपने शहर में काम खोजें और आवेदन करें दबाएं।',
    appliedOn: 'आवेदन तिथि',
    employerContact: 'नियोक्ता का नंबर',
    employerSubtitle: 'बोलकर बताएं आपको कितने और किस काम के लिए मजदूर चाहिए।',
    confirmJobTitle: 'काम की जानकारी जांचें और प्रकाशित करें',
    confirmJobSubtitle: 'प्रकाशित करने से पहले सभी विवरण की जांच और सुधार करें।',
    missingFieldsWarning: 'कृपया आगे बढ़ने से पहले छूटे हुए विवरण भरें।',
    fieldCategory: 'काम की श्रेणी',
    fieldJobTitle: 'काम का शीर्षक',
    fieldDescription: 'काम का विवरण',
    fieldWorkersRequired: 'कितने मजदूर चाहिए',
    fieldLocation: 'काम का स्थान (शहर/गाँव)',
    fieldWorkDate: 'काम की तारीख',
    fieldStartTime: 'शुरू होने का समय',
    fieldEndTime: 'समाप्त होने का समय',
    fieldDailyWage: 'प्रतिदिन दिहाड़ी (₹ प्रति व्यक्ति)',
    publishJobBtn: 'पुष्टि करें और काम डालें',
    publishingJob: 'प्रकाशित हो रहा है...',
    cancelEdit: 'रद्द करें',
    jobPublishedSuccess: 'काम सफलतापूर्वक प्रकाशित हो गया! अब मजदूर आवेदन कर सकते हैं।',
    activeJobsTitle: 'सक्रिय काम और आवेदक',
    noEmployerJobsYet: 'आपने अभी तक कोई काम पोस्ट नहीं किया है।',
    noEmployerJobsHint: 'ऊपर माइक दबाकर बोलें कि आपको कितने मजदूर चाहिए।',
    totalVacancies: 'कुल जगह',
    applicationsReceived: 'प्राप्त आवेदन',
    confirmedWorkers: 'स्वीकृत मजदूर',
    remainingSlots: 'बाकी जगह',
    applicantsHeading: 'आवेदक',
    noApplicantsYet: 'अभी तक किसी मजदूर ने आवेदन नहीं किया है।',
    acceptBtn: 'स्वीकार करें',
    rejectBtn: 'अस्वीकार करें',
    closeJobBtn: 'काम बंद करें',
    reopenJobBtn: 'फिर से खोलें',
    jobStatusOpen: 'खुला है',
    jobStatusFilled: 'भर गया',
    jobStatusClosed: 'बंद',
    notificationsTitle: 'सूचनाएं',
    markAllRead: 'सभी पढ़ी हुई मानें',
    markRead: 'पढ़ा मानें',
    unreadLabel: 'नई',
    noNotifications: 'अभी कोई सूचना नहीं है।',
    noNotificationsHint: 'आवेदन और काम से जुड़ी सूचनाएं यहाँ दिखेंगी।',
    categories: {
      agriculture: 'खेती और फसल काम',
      construction: 'निर्माण और राजमिस्त्री',
      shop_helper: 'दुकान और स्टोर सहायक',
      loading_transport: 'लोडिंग और परिवहन',
      cleaning_maintenance: 'सफाई और रखरखाव',
      general_labour: 'सामान्य दिहाड़ी काम',
    },
    statuses: {
      pending: 'प्रतीक्षारत',
      accepted: 'स्वीकृत',
      rejected: 'अस्वीकृत',
    },
    navSettings: 'सेटिंग्स',
    settingsTitle: 'प्रोफ़ाइल और सेटिंग्स',
    profileDetailsTitle: 'आपके WorkBridge खाते का विवरण',
    privacyNoteTitle: 'वॉइस और डेटा गोपनीयता',
    privacyNoteBody:
      'बोलकर दिए गए निर्देश केवल आपकी वर्तमान खोज या काम भरने के लिए उपयोग होते हैं और सत्र समाप्त होने या खाता हटाने पर नहीं रखे जाते।',
    deleteAccountSectionTitle: 'खाता हटाएं (Delete Account)',
    deleteAccountSectionDesc:
      'अपना WorkBridge खाता और उससे जुड़ी सभी व्यक्तिगत जानकारी, काम, आवेदन, सूचनाएं और सत्र डेटा स्थायी रूप से हटाएं।',
    deleteAccountBtn: 'खाता हटाएं',
    deleteAccountWarning:
      'क्या आप वाकई अपना WorkBridge खाता स्थायी रूप से हटाना चाहते हैं? आपकी सभी व्यक्तिगत जानकारी, काम, आवेदन और जुड़ा डेटा स्थायी रूप से मिटा दिया जाएगा। इसे वापस नहीं लाया जा सकता।',
    deleteConfirmPasswordLabel: 'अपना वर्तमान पासवर्ड दर्ज करें',
    deleteConfirmKeywordLabel: 'पुष्टि के लिए DELETE टाइप करें',
    deleteConfirmKeywordPlaceholder: 'DELETE',
    deleteFinalBtn: 'मेरा खाता स्थायी रूप से हटाएं',
    deletingAccountBtn: 'खाता हटाया जा रहा है...',
    accountDeletedBanner:
      'आपका खाता और उससे जुड़ी सभी व्यक्तिगत जानकारी तथा गतिविधि डेटा WorkBridge से स्थायी रूप से हटा दिए गए हैं।',
    validationPasswordMismatch: 'पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।',
    validationRequiredFields: 'कृपया सभी आवश्यक जानकारी भरें।',
  },
  kn: {
    brandName: 'WorkBridge',
    tagline: 'ಮಾತನಾಡಿ. ಸಂಪರ್ಕಿಸಿ. ಕೆಲಸ ಮಾಡಿ.',
    heroTitle: 'ಮಾತನಾಡುವ ಮೂಲಕ ದಿನಗೂಲಿ ಕೆಲಸ ಹುಡುಕಿ ಅಥವಾ ಕಾರ್ಮಿಕರನ್ನು ನೇಮಿಸಿ.',
    heroSubtitle:
      'ಭಾರತದ ರೈತರು, ಗುತ್ತಿಗೆದಾರರು, ಅಂಗಡಿ ಮಾಲೀಕರು ಮತ್ತು ದಿನಗೂಲಿ ಕಾರ್ಮಿಕರಿಗಾಗಿ. ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ—ಉದ್ದವಾದ ಫಾರ್ಮ್ ತುಂಬುವ ಅಗತ್ಯವಿಲ್ಲ.',
    heroListenGuide: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಕೇಳಿ',
    workerHighlightTitle: 'ದಿನಗೂಲಿ ಕಾರ್ಮಿಕರಿಗಾಗಿ',
    workerHighlightDesc: 'ಮೈಕ್ ಒತ್ತಿ, ನಿಮ್ಮ ಊರು ಮತ್ತು ಕೆಲಸದ ಪ್ರಕಾರ ಹೇಳಿ, ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
    employerHighlightTitle: 'ರೈತರು ಮತ್ತು ಗುತ್ತಿಗೆದಾರರಿಗಾಗಿ',
    employerHighlightDesc: 'ಎಷ್ಟು ಜನ ಬೇಕು, ದಿನಾಂಕ ಮತ್ತು ದಿನಗೂಲಿ ಎಷ್ಟು ಎಂದು ಮಾತನಾಡಿ ಹೇಳಿ. ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಿಸಿ.',
    languageLabel: 'ಭಾಷೆ',
    signUp: 'ನೋಂದಣಿ',
    login: 'ಲಾಗಿನ್',
    logout: 'ಲಾಗ್ ಔಟ್',
    createAccount: 'ನಿಮ್ಮ WorkBridge ಖಾತೆ ತೆರೆಯಿರಿ',
    welcomeBack: 'WorkBridge ಗೆ ಲಾಗಿನ್ ಆಗಿ',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    fullNamePlaceholder: 'ಉದಾ: ರಮೇಶ್ ಗೌಡ',
    username: 'ಯೂಸರ್‌ನೇಮ್',
    usernamePlaceholder: 'ಉದಾ: ramesh_mysuru',
    mobileNumber: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    mobilePlaceholder: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    city: 'ಊರು / ನಗರ',
    cityPlaceholder: 'ಉದಾ: ಮೈಸೂರು',
    accountType: 'ಖಾತೆಯ ಪ್ರಕಾರ',
    roleWorker: 'ಕಾರ್ಮಿಕರು (Worker)',
    roleEmployer: 'ಉದ್ಯೋಗದಾತರು (Employer)',
    roleWorkerDesc: 'ದಿನಗೂಲಿ ಕೆಲಸ ಹುಡುಕಿ',
    roleEmployerDesc: 'ಮಾತಿನ ಮೂಲಕ ಜನರನ್ನು ಕರೆಯಿರಿ',
    password: 'ಪಾಸ್‌ವರ್ಡ್',
    confirmPassword: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
    passwordPlaceholder: 'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು',
    submitSignUp: 'ಡೆಮೊ OTP ಜೊತೆ ಮುಂದುವರಿಯಿರಿ',
    submitLogin: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಲಾಗಿನ್ ಆಗಿ',
    switchToLogin: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಲಾಗಿನ್ ಆಗಿ',
    switchToSignUp: 'ಹೊಸಬರೇ? ಖಾತೆ ತೆರೆಯಿರಿ',
    otpTitle: 'ಡೆಮೊ OTP ಪರಿಶೀಲನೆ',
    otpDemoBanner:
      'ಪ್ರೋಟೋಟೈಪ್ ಡೆಮೊ ಮೋಡ್: ನಿಜವಾದ SMS ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ. ಖಾತೆ ದೃಢೀಕರಿಸಲು ಕೆಳಗಿನ 6 ಅಂಕಿಯ ಡೆಮೊ ಕೋಡ್ ಬಳಸಿ.',
    otpCodeDisplayLabel: 'ನಿಮ್ಮ ಡೆಮೊ ಪರಿಶೀಲನಾ ಕೋಡ್',
    otpInputLabel: '6 ಅಂಕಿಯ OTP ನಮೂದಿಸಿ',
    otpInputPlaceholder: '6 ಅಂಕಿಯ ಕೋಡ್',
    otpVerifyButton: 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರವೇಶಿಸಿ',
    otpResendButton: 'ಹೊಸ ಡೆಮೊ OTP ಪಡೆಯಿರಿ',
    otpExpiresIn: 'ಅವಧಿ ಮುಗಿಯುವ ಸಮಯ',
    otpBackToLogin: 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    navFindWork: 'ಕೆಲಸ ಹುಡುಕಿ',
    navMyApplications: 'ನನ್ನ ಅರ್ಜಿಗಳು',
    navPostVoice: 'ಮಾತಿನ ಮೂಲಕ ಕೆಲಸ ಹಾಕಿ',
    navActiveJobs: 'ಸಕ್ರಿಯ ಕೆಲಸಗಳು',
    navNotifications: 'ಸೂಚನೆಗಳು',
    voiceSpeakTitleWorker: 'ಕೆಲಸ ಹುಡುಕಲು ಮಾತನಾಡಿ',
    voiceSpeakTitleEmployer: 'ಕಾರ್ಮಿಕರನ್ನು ಕರೆಯಲು ಮಾತನಾಡಿ',
    voiceStartMic: 'ಮಾತನಾಡಲು ಒತ್ತಿ',
    voiceStopMic: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
    voiceRecording: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ... ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ',
    voiceTapExample: 'ಈ ಉದಾಹರಣೆ ಪ್ರಯತ್ನಿಸಿ',
    voiceTranscriptLabel: 'ಗುರುತಿಸಿದ ಅಥವಾ ಟೈಪ್ ಮಾಡಿದ ವಾಕ್ಯ (ತಿದ್ದುಪಡಿ ಮಾಡಬಹುದು)',
    voicePlaceholderWorker: 'ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ: "ನಾನು ಮೈಸೂರಿನಲ್ಲಿ ಇದ್ದೇನೆ. ನನಗೆ ಕೃಷಿ ಕೆಲಸ ಬೇಕು."',
    voicePlaceholderEmployer:
      'ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ: "ನಾಳೆ ಮೈಸೂರಿನಲ್ಲಿ ಕೊಯ್ಲು ಕೆಲಸಕ್ಕೆ 15 ಜನ ಬೇಕು. ದಿನಕ್ಕೆ 600 ರೂಪಾಯಿ ಕೂಲಿ ಕೊಡುತ್ತೇನೆ."',
    voiceWisprHint: 'ಬ್ರೌಸರ್ ಮೈಕ್, Wispr Flow ವಾಯ್ಸ್ ಕೀಬೋರ್ಡ್ ಅಥವಾ ಟೈಪಿಂಗ್ ಎಲ್ಲವೂ ಬೆಂಬಲಿತವಾಗಿದೆ.',
    voiceRetry: 'ಅಳಿಸಿ ಮತ್ತೆ ಹೇಳಿ',
    voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. Wispr Flow ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    voiceMicDenied: 'ಮೈಕ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    voiceSearchBtn: 'ಸರಿಹೊಂದುವ ಕೆಲಸ ಹುಡುಕಿ',
    voiceExtractBtn: 'ಕೆಲಸದ ವಿವರ ಪಡೆಯಿರಿ',
    voiceProcessing: 'ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...',
    workerExamplePhrase: 'ನಾನು ಮೈಸೂರಿನಲ್ಲಿ ಇದ್ದೇನೆ. ನನಗೆ ಕೃಷಿ ಕೆಲಸ ಬೇಕು.',
    employerExamplePhrase: 'ನಾಳೆ ಮೈಸೂರಿನಲ್ಲಿ ಕೊಯ್ಲು ಕೆಲಸಕ್ಕೆ 15 ಜನ ಬೇಕು. ದಿನಕ್ಕೆ 600 ರೂಪಾಯಿ ಕೂಲಿ ಕೊಡುತ್ತೇನೆ.',
    listen: 'ಕೇಳಿ',
    stopListening: 'ನಿಲ್ಲಿಸಿ',
    welcomeGreeting: 'ನಮಸ್ಕಾರ',
    workerSubtitle: 'ನಿಮ್ಮ ಹತ್ತಿರದ ಕೆಲಸ ಹುಡುಕಲು ಮೈಕ್ ಒತ್ತಿ ಅಥವಾ ಕೆಳಗಿನ ಪಟ್ಟಿ ನೋಡಿ.',
    availableJobs: 'ಲಭ್ಯವಿರುವ ಕೆಲಸಗಳು',
    filterLocation: 'ಊರು / ಸ್ಥಳ',
    filterAllCategories: 'ಎಲ್ಲಾ ಕೆಲಸಗಳು',
    filterAnyDate: 'ಯಾವುದೇ ದಿನಾಂಕ',
    filterToday: 'ಇಂದು',
    filterTomorrow: 'ನಾಳೆ',
    filterThisWeek: 'ಈ ವಾರ',
    clearFilters: 'ಎಲ್ಲಾ ಕೆಲಸ ತೋರಿಸಿ',
    noJobsFound: 'ಸದ್ಯಕ್ಕೆ ಸರಿಹೊಂದುವ ಕೆಲಸಗಳು ಸಿಗಲಿಲ್ಲ.',
    noJobsFoundHint: 'ಸ್ಥಳದ ಫಿಲ್ಟರ್ ತೆಗೆದು ನೋಡಿ ಅಥವಾ ಬೇರೆ ಪದಗಳಲ್ಲಿ ಹುಡುಕಿ.',
    perDay: 'ದಿನಕ್ಕೆ',
    workersNeeded: 'ಬೇಕಾದವರು',
    confirmedLabel: 'ದೃಢೀಕೃತ',
    vacanciesLeft: 'ಉಳಿದ ಸ್ಥಾನಗಳು',
    postedBy: 'ಉದ್ಯೋಗದಾತರು',
    applyNow: 'ಕೆಲಸಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    applying: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    appliedPending: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ · ಕಾಯುತ್ತಿದೆ',
    applicationAccepted: 'ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ',
    applicationRejected: 'ಆಯ್ಕೆಯಾಗಿಲ್ಲ',
    jobFilled: 'ಎಲ್ಲಾ ಸ್ಥಾನಗಳು ಭರ್ತಿ',
    myApplicationsTitle: 'ನನ್ನ ಅರ್ಜಿಗಳು',
    noApplicationsYet: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿಲ್ಲ.',
    noApplicationsHint: 'ನಿಮ್ಮ ಊರಿನಲ್ಲಿ ಕೆಲಸ ಹುಡುಕಿ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಒತ್ತಿ.',
    appliedOn: 'ಅರ್ಜಿ ದಿನಾಂಕ',
    employerContact: 'ಉದ್ಯೋಗದಾತರ ಫೋನ್',
    employerSubtitle: 'ನಿಮಗೆ ಬೇಕಾದ ಕಾರ್ಮಿಕರ ಬಗ್ಗೆ ಸಹಜವಾಗಿ ಮಾತನಾಡಿ—ನಾವು ವಿವರ ಸಿದ್ಧಪಡಿಸುತ್ತೇವೆ.',
    confirmJobTitle: 'ಕೆಲಸದ ವಿವರ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರಕಟಿಸಿ',
    confirmJobSubtitle: 'ಕಾರ್ಮಿಕರಿಗೆ ಕಳುಹಿಸುವ ಮೊದಲು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    missingFieldsWarning: 'ದಯವಿಟ್ಟು ಪ್ರಕಟಿಸುವ ಮೊದಲು ಕಾಣೆಯಾದ ವಿವರಗಳನ್ನು ತುಂಬಿ.',
    fieldCategory: 'ಕೆಲಸದ ವಿಭಾಗ',
    fieldJobTitle: 'ಕೆಲಸದ ಶೀರ್ಷಿಕೆ',
    fieldDescription: 'ಕೆಲಸದ ವಿವರ',
    fieldWorkersRequired: 'ಬೇಕಾದ ಕಾರ್ಮಿಕರ ಸಂಖ್ಯೆ',
    fieldLocation: 'ಕೆಲಸದ ಸ್ಥಳ (ಊರು/ಗ್ರಾಮ)',
    fieldWorkDate: 'ಕೆಲಸದ ದಿನಾಂಕ',
    fieldStartTime: 'ಪ್ರಾರಂಭ ಸಮಯ',
    fieldEndTime: 'ಮುಗಿಯುವ ಸಮಯ',
    fieldDailyWage: 'ದಿನಗೂಲಿ (₹ ಒಬ್ಬರಿಗೆ)',
    publishJobBtn: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪ್ರಕಟಿಸಿ',
    publishingJob: 'ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ...',
    cancelEdit: 'ರದ್ದುಮಾಡಿ',
    jobPublishedSuccess: 'ಕೆಲಸ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕಟವಾಗಿದೆ! ಕಾರ್ಮಿಕರು ಈಗ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು.',
    activeJobsTitle: 'ಸಕ್ರಿಯ ಕೆಲಸಗಳು ಮತ್ತು ಅರ್ಜಿದಾರರು',
    noEmployerJobsYet: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸವನ್ನು ಪೋಸ್ಟ್ ಮಾಡಿಲ್ಲ.',
    noEmployerJobsHint: 'ಮೇಲಿನ ಮೈಕ್ ಒತ್ತಿ ನಿಮಗೆ ಬೇಕಾದ ಕಾರ್ಮಿಕರ ಬಗ್ಗೆ ಮಾತನಾಡಿ.',
    totalVacancies: 'ಒಟ್ಟು ಸ್ಥಾನಗಳು',
    applicationsReceived: 'ಬಂದ ಅರ್ಜಿಗಳು',
    confirmedWorkers: 'ದೃಢೀಕೃತ ಕಾರ್ಮಿಕರು',
    remainingSlots: 'ಉಳಿದ ಸ್ಥಾನಗಳು',
    applicantsHeading: 'ಅರ್ಜಿದಾರರು',
    noApplicantsYet: 'ಇನ್ನೂ ಯಾರೂ ಅರ್ಜಿ ಸಲ್ಲಿಸಿಲ್ಲ.',
    acceptBtn: 'ಒಪ್ಪಿಕೊಳ್ಳಿ',
    rejectBtn: 'ತಿರಸ್ಕರಿಸಿ',
    closeJobBtn: 'ಕೆಲಸ ಮುಚ್ಚಿ',
    reopenJobBtn: 'ಮತ್ತೆ ತೆರೆಯಿರಿ',
    jobStatusOpen: 'ತೆರೆದಿದೆ',
    jobStatusFilled: 'ಭರ್ತಿಯಾಗಿದೆ',
    jobStatusClosed: 'ಮುಚ್ಚಲಾಗಿದೆ',
    notificationsTitle: 'ಸೂಚನೆಗಳು',
    markAllRead: 'ಎಲ್ಲಾ ಓದಿದಂತೆ ಗುರುತಿಸಿ',
    markRead: 'ಓದಲಾಗಿದೆ',
    unreadLabel: 'ಹೊಸದು',
    noNotifications: 'ಇನ್ನೂ ಯಾವುದೇ ಸೂಚನೆಗಳಿಲ್ಲ.',
    noNotificationsHint: 'ಅರ್ಜಿಗಳು ಮತ್ತು ಕೆಲಸದ ಅಪ್‌ಡೇಟ್‌ಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    categories: {
      agriculture: 'ಕೃಷಿ ಮತ್ತು ಕೊಯ್ಲು ಕೆಲಸ',
      construction: 'ಕಟ್ಟಡ ಮತ್ತು ಗಾರೆ ಕೆಲಸ',
      shop_helper: 'ಅಂಗಡಿ ಮತ್ತು ಮಳಿಗೆ ಸಹಾಯಕ',
      loading_transport: 'ಲೋಡಿಂಗ್ ಮತ್ತು ಸಾಗಾಣಿಕೆ',
      cleaning_maintenance: 'ಸ್ವಚ್ಛತೆ ಮತ್ತು ನಿರ್ವಹಣೆ',
      general_labour: 'ಸಾಮಾನ್ಯ ದಿನಗೂಲಿ ಕೆಲಸ',
    },
    statuses: {
      pending: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
      accepted: 'ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ',
      rejected: 'ಆಯ್ಕೆಯಾಗಿಲ್ಲ',
    },
    navSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    settingsTitle: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    profileDetailsTitle: 'ನಿಮ್ಮ WorkBridge ಖಾತೆಯ ವಿವರಗಳು',
    privacyNoteTitle: 'ಧ್ವನಿ ಮತ್ತು ಡೇಟಾ ಗೌಪ್ಯತೆ',
    privacyNoteBody:
      'ಧ್ವನಿ ವಾಕ್ಯಗಳನ್ನು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಹುಡುಕಾಟ ಅಥವಾ ಕೆಲಸದ ಫಾರ್ಮ್ ತುಂಬಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ ಮತ್ತು ಖಾತೆ ಅಳಿಸಿದ ನಂತರ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
    deleteAccountSectionTitle: 'ಖಾತೆ ಅಳಿಸಿ (Delete Account)',
    deleteAccountSectionDesc:
      'ನಿಮ್ಮ WorkBridge ಖಾತೆ ಮತ್ತು ಎಲ್ಲಾ ವೈಯಕ್ತಿಕ ವಿವರಗಳು, ಕೆಲಸಗಳು, ಅರ್ಜಿಗಳು, ಸೂಚನೆಗಳು ಹಾಗೂ ಸೆಷನ್ ಡೇಟಾವನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ.',
    deleteAccountBtn: 'ಖಾತೆ ಅಳಿಸಿ',
    deleteAccountWarning:
      'ನಿಮ್ಮ WorkBridge ಖಾತೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ? ನಿಮ್ಮ ಎಲ್ಲಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ, ಕೆಲಸಗಳು, ಅರ್ಜಿಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಡೇಟಾ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತದೆ. ಇದನ್ನು ಹಿಂಪಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    deleteConfirmPasswordLabel: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ',
    deleteConfirmKeywordLabel: 'ದೃಢೀಕರಿಸಲು DELETE ಎಂದು ಟೈಪ್ ಮಾಡಿ',
    deleteConfirmKeywordPlaceholder: 'DELETE',
    deleteFinalBtn: 'ನನ್ನ ಖಾತೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ',
    deletingAccountBtn: 'ಖಾತೆ ಅಳಿಸಲಾಗುತ್ತಿದೆ...',
    accountDeletedBanner:
      'ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಅದಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಎಲ್ಲಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಹಾಗೂ ಚಟುವಟಿಕೆ ಡೇಟಾವನ್ನು WorkBridge ನಿಂದ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲಾಗಿದೆ.',
    validationPasswordMismatch: 'ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ದೃಢೀಕರಣ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
    validationRequiredFields: 'ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಅಗತ್ಯ ವಿವರಗಳನ್ನು ತುಂಬಿ.',
  },
};

export function formatJobSpeechSummary(
  job: {
    title: string;
    location: string;
    wage: number;
    workDate: string;
    startTime: string;
    endTime: string;
    remainingVacancies: number;
    employerName?: string;
  },
  lang: SupportedLanguage
): string {
  if (lang === 'hi') {
    return `${job.title}, स्थान ${job.location}, तारीख ${job.workDate}, समय ${job.startTime} से ${job.endTime}, दिहाड़ी ${job.wage} रुपये प्रति दिन, ${job.remainingVacancies} जगह खाली हैं।`;
  }
  if (lang === 'kn') {
    return `${job.title}, ಸ್ಥಳ ${job.location}, ದಿನಾಂಕ ${job.workDate}, ಸಮಯ ${job.startTime} ರಿಂದ ${job.endTime}, ದಿನಗೂಲಿ ${job.wage} ರೂಪಾಯಿ, ${job.remainingVacancies} ಸ್ಥಾನಗಳು ಖಾಲಿ ಇವೆ.`;
  }
  return `${job.title} in ${job.location} on ${job.workDate}, from ${job.startTime} to ${job.endTime}. Daily wage is ${job.wage} rupees per day. ${job.remainingVacancies} vacancies remaining.`;
}
