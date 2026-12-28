export type Locale = "en" | "zh" | "fr";

export const locales: Locale[] = ["en", "zh", "fr"];

export const localeLabels: Record<Locale, string> = {
  en: "EN",
  zh: "中文",
  fr: "FR",
};

export type HomeDictionary = {
  title: string;
  subtitle: string;
  login: string;
  createAccount: string;
};

export const homeDictionaries: Record<Locale, HomeDictionary> = {
  en: {
    title: "Jiarui Education Online Study Platform",
    subtitle: "Learn Better. Grow Further.",
    login: "Log in",
    createAccount: "Create an account",
  },
  zh: {
    title: "嘉瑞教育在线学习平台",
    subtitle: "汇聚优质课程，助力每一步学习与成长。",
    login: "登录",
    createAccount: "创建账户",
  },
  fr: {
    title: "Jiarui Éducation Plateforme d'études en ligne",
    subtitle: "Apprenez mieux. Progressez plus loin.",
    login: "Se connecter",
    createAccount: "Créer un compte",
  },
};

export type RegisterDictionary = {
  title: string;
  subtitle: string;
  owlKicker: string;
  owlBullet1Prefix: string;
  owlBullet1Strong: string;
  owlBullet1Suffix: string;
  owlBullet2Prefix: string;
  owlBullet2Strong: string;
  owlBullet2Suffix: string;
  firstNameLabel: string;
  lastNameLabel: string;
  namePlaceholder: string;
  preferredNameLabel: string;
  preferredNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  wechatLabel: string;
  wechatPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  confirmLabel: string;
  confirmPlaceholder: string;
  submit: string;
  submitting: string;
  haveAccount: string;
  logIn: string;
  doneTitle: string;
  doneBodyPrefix: string;
  doneBodySuffix: string;
  goToLogin: string;
  errors: {
    firstNameRequired: string;
    lastNameRequired: string;
    emailRequired: string;
    emailInvalid: string;
    phoneRequired: string;
    wechatRequired: string;
    wechatInvalid: string;
    passwordTooShort: string;
    passwordMismatch: string;
    emailTaken: string;
    phoneTaken: string;
    wechatTaken: string;
    createFailed: string;
    networkError: string;
  };
};

export const registerDictionaries: Record<Locale, RegisterDictionary> = {
  en: {
    title: "Create your account",
    subtitle: "Register to use the online study platform.",
    owlKicker: "Hoot! Before you fly off —",
    owlBullet1Prefix: "Your ",
    owlBullet1Strong: "name, email, and WeChat ID",
    owlBullet1Suffix: " are how we match you to your reservation.",
    owlBullet2Prefix: "",
    owlBullet2Strong: "Double-check them",
    owlBullet2Suffix: " — they can't be easily changed later.",
    firstNameLabel: "First name",
    lastNameLabel: "Last name",
    namePlaceholder: "As on your ID",
    preferredNameLabel: "Preferred name",
    preferredNamePlaceholder: "Optional",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    phoneLabel: "Phone number",
    phonePlaceholder: "+1 416 555 0123",
    wechatLabel: "WeChat ID",
    wechatPlaceholder: "your_wechat_id",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 8 characters",
    confirmLabel: "Confirm password",
    confirmPlaceholder: "Re-enter your password",
    submit: "Create account",
    submitting: "Creating account…",
    haveAccount: "Already have an account?",
    logIn: "Log in",
    doneTitle: "Account created",
    doneBodyPrefix: "Your account for ",
    doneBodySuffix: " is ready. You can log in now.",
    goToLogin: "Go to login",
    errors: {
      firstNameRequired: "Legal first name is required.",
      lastNameRequired: "Legal last name is required.",
      emailRequired: "Email is required.",
      emailInvalid: "Please enter a valid email address.",
      phoneRequired: "Phone number is required.",
      wechatRequired: "WeChat ID is required.",
      wechatInvalid:
        "WeChat ID must be 6-20 characters, use letters, numbers, underscores or hyphens, and start with a letter.",
      passwordTooShort: "Password must be at least 8 characters.",
      passwordMismatch: "Passwords do not match.",
      emailTaken: "This email is already registered.",
      phoneTaken: "This phone number is already in use.",
      wechatTaken: "This WeChat ID is already in use.",
      createFailed: "Could not create your account. Please try again.",
      networkError: "Could not reach the registration server. Please try again in a moment.",
    },
  },
  zh: {
    title: "创建您的账户",
    subtitle: "注册以使用在线学习平台。",
    owlKicker: "咕咕！飞走之前，听我一句——",
    owlBullet1Prefix: "",
    owlBullet1Strong: "姓名、邮箱、微信号",
    owlBullet1Suffix: " 是我们核对预约的关键信息。",
    owlBullet2Prefix: "请 ",
    owlBullet2Strong: "仔细填写并确认无误",
    owlBullet2Suffix: "，注册后不易更改。",
    firstNameLabel: "名字",
    lastNameLabel: "姓氏",
    namePlaceholder: "与证件一致",
    preferredNameLabel: "昵称",
    preferredNamePlaceholder: "选填",
    emailLabel: "邮箱",
    emailPlaceholder: "you@example.com",
    phoneLabel: "电话号码",
    phonePlaceholder: "+1 416 555 0123",
    wechatLabel: "微信号",
    wechatPlaceholder: "your_wechat_id",
    passwordLabel: "密码",
    passwordPlaceholder: "至少8个字符",
    confirmLabel: "确认密码",
    confirmPlaceholder: "请再次输入密码",
    submit: "创建账户",
    submitting: "正在创建账户…",
    haveAccount: "已经有账户了？",
    logIn: "登录",
    doneTitle: "账户创建成功",
    doneBodyPrefix: "您的账户 ",
    doneBodySuffix: " 已准备就绪，现在可以登录了。",
    goToLogin: "前往登录",
    errors: {
      firstNameRequired: "请填写名字。",
      lastNameRequired: "请填写姓氏。",
      emailRequired: "请填写邮箱。",
      emailInvalid: "请输入有效的邮箱地址。",
      phoneRequired: "请填写电话号码。",
      wechatRequired: "请填写微信号。",
      wechatInvalid:
        "微信号需为6-20个字符，仅限字母、数字、下划线或连字符，且必须以字母开头。",
      passwordTooShort: "密码至少需要8个字符。",
      passwordMismatch: "两次输入的密码不一致。",
      emailTaken: "该邮箱已被注册。",
      phoneTaken: "该电话号码已被使用。",
      wechatTaken: "该微信号已被使用。",
      createFailed: "账户创建失败，请重试。",
      networkError: "无法连接注册服务器，请稍后再试。",
    },
  },
  fr: {
    title: "Créez votre compte",
    subtitle: "Inscrivez-vous pour utiliser la plateforme d'études en ligne.",
    owlKicker: "Hou hou ! Avant de vous envoler —",
    owlBullet1Prefix: "Vos ",
    owlBullet1Strong: "nom, e-mail et identifiant WeChat",
    owlBullet1Suffix: " permettent de vous associer à votre réservation.",
    owlBullet2Prefix: "",
    owlBullet2Strong: "Vérifiez-les bien",
    owlBullet2Suffix: " — ils ne peuvent pas être facilement modifiés par la suite.",
    firstNameLabel: "Prénom",
    lastNameLabel: "Nom de famille",
    namePlaceholder: "Comme sur votre pièce d'identité",
    preferredNameLabel: "Nom préféré",
    preferredNamePlaceholder: "Facultatif",
    emailLabel: "E-mail",
    emailPlaceholder: "vous@exemple.com",
    phoneLabel: "Numéro de téléphone",
    phonePlaceholder: "+1 416 555 0123",
    wechatLabel: "Identifiant WeChat",
    wechatPlaceholder: "votre_identifiant_wechat",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "8 caractères minimum",
    confirmLabel: "Confirmer le mot de passe",
    confirmPlaceholder: "Ressaisissez votre mot de passe",
    submit: "Créer un compte",
    submitting: "Création du compte…",
    haveAccount: "Vous avez déjà un compte ?",
    logIn: "Se connecter",
    doneTitle: "Compte créé",
    doneBodyPrefix: "Votre compte pour ",
    doneBodySuffix: " est prêt. Vous pouvez vous connecter dès maintenant.",
    goToLogin: "Aller à la connexion",
    errors: {
      firstNameRequired: "Le prénom légal est requis.",
      lastNameRequired: "Le nom de famille légal est requis.",
      emailRequired: "L'e-mail est requis.",
      emailInvalid: "Veuillez saisir une adresse e-mail valide.",
      phoneRequired: "Le numéro de téléphone est requis.",
      wechatRequired: "L'identifiant WeChat est requis.",
      wechatInvalid:
        "L'identifiant WeChat doit comporter 6 à 20 caractères, utiliser des lettres, chiffres, tirets bas ou traits d'union, et commencer par une lettre.",
      passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      emailTaken: "Cet e-mail est déjà enregistré.",
      phoneTaken: "Ce numéro de téléphone est déjà utilisé.",
      wechatTaken: "Cet identifiant WeChat est déjà utilisé.",
      createFailed: "Impossible de créer votre compte. Veuillez réessayer.",
      networkError:
        "Impossible de joindre le serveur d'inscription. Veuillez réessayer dans un instant.",
    },
  },
};

export type LoginDictionary = {
  title: string;
  subtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  rememberMe: string;
  submit: string;
  submitting: string;
  noAccount: string;
  createOne: string;
  verifyEmailNotice: string;
  invalidCredentials: string;
};

export const loginDictionaries: Record<Locale, LoginDictionary> = {
  en: {
    title: "Welcome back",
    subtitle: "Log in to check your courses.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Your password",
    rememberMe: "Remember me",
    submit: "Log in",
    submitting: "Logging in…",
    noAccount: "No account yet?",
    createOne: "Create one",
    verifyEmailNotice:
      "Please verify your email first — check your inbox for the link we sent when you registered.",
    invalidCredentials: "Invalid email or password.",
  },
  zh: {
    title: "欢迎回来",
    subtitle: "登录以查看您的课程。",
    emailLabel: "邮箱",
    emailPlaceholder: "you@example.com",
    passwordLabel: "密码",
    passwordPlaceholder: "请输入密码",
    rememberMe: "记住我",
    submit: "登录",
    submitting: "正在登录…",
    noAccount: "还没有账户？",
    createOne: "创建账户",
    verifyEmailNotice: "请先验证您的邮箱——请查收注册时我们发送的验证邮件。",
    invalidCredentials: "邮箱或密码不正确。",
  },
  fr: {
    title: "Content de vous revoir",
    subtitle: "Connectez-vous pour consulter vos cours.",
    emailLabel: "E-mail",
    emailPlaceholder: "vous@exemple.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Votre mot de passe",
    rememberMe: "Se souvenir de moi",
    submit: "Se connecter",
    submitting: "Connexion…",
    noAccount: "Pas encore de compte ?",
    createOne: "Créez-en un",
    verifyEmailNotice:
      "Veuillez d'abord vérifier votre e-mail — consultez votre boîte de réception pour le lien envoyé lors de votre inscription.",
    invalidCredentials: "E-mail ou mot de passe invalide.",
  },
};

export type StudentDashboardDictionary = {
  dashboardNav: string;
  reservationNav: string;
  coursesTitle: string;
  comingSoon: string;
  loggedInAs: string;
  viewFullInfo: string;
  signOut: string;
  signingOut: string;
  infoKicker: string;
  infoTitle: string;
  wechatIdLabel: string;
  fullNameLabel: string;
  emailLabel: string;
  notProvided: string;
  wrongInfoNote: string;
  updateInfo: string;
  createCourseButton: string;
};

export const studentDashboardDictionaries: Record<Locale, StudentDashboardDictionary> = {
  en: {
    dashboardNav: "Dashboard",
    reservationNav: "Study room reservation",
    coursesTitle: "Courses",
    comingSoon: "Coming soon.",
    loggedInAs: "Logged in as:",
    viewFullInfo: "View full information",
    signOut: "Sign out",
    signingOut: "Signing out…",
    infoKicker: "User information",
    infoTitle: "Information that will be used for reservations",
    wechatIdLabel: "WeChat ID",
    fullNameLabel: "Full name",
    emailLabel: "Email address",
    notProvided: "Not provided",
    wrongInfoNote: "Something is wrong?",
    updateInfo: "Update information",
    createCourseButton: "Create a new course",
  },
  zh: {
    dashboardNav: "主页",
    reservationNav: "自习室预约",
    coursesTitle: "全部课程",
    comingSoon: "即将上线。",
    loggedInAs: "登录身份：",
    viewFullInfo: "查看完整信息",
    signOut: "退出登录",
    signingOut: "正在退出…",
    infoKicker: "用户信息",
    infoTitle: "用于预约的信息",
    wechatIdLabel: "微信号",
    fullNameLabel: "姓名",
    emailLabel: "邮箱地址",
    notProvided: "未提供",
    wrongInfoNote: "信息有误？",
    updateInfo: "更新信息",
    createCourseButton: "创建新课程",
  },
  fr: {
    dashboardNav: "Tableau de bord",
    reservationNav: "Réservation de salle d'étude",
    coursesTitle: "Cours",
    comingSoon: "Bientôt disponible.",
    loggedInAs: "Connecté en tant que :",
    viewFullInfo: "Voir toutes les informations",
    signOut: "Se déconnecter",
    signingOut: "Déconnexion…",
    infoKicker: "Informations utilisateur",
    infoTitle: "Informations utilisées pour les réservations",
    wechatIdLabel: "Identifiant WeChat",
    fullNameLabel: "Nom complet",
    emailLabel: "Adresse e-mail",
    notProvided: "Non renseigné",
    wrongInfoNote: "Une information est incorrecte ?",
    updateInfo: "Modifier les informations",
    createCourseButton: "Créer un nouveau cours",
  },
};

export type CreateCourseDictionary = {
  modalKicker: string;
  modalTitle: string;
  close: string;
  examTypeLabel: string;
  examTypePlaceholder: string;
  courseTypeLabel: string;
  courseTypePlaceholder: string;
  courseTypeOptions: string[];
  teacherLabel: string;
  teacherPlaceholder: string;
  startDateLabel: string;
  scheduleLabel: string;
  schedulePlaceholder: string;
  weekdayLabels: string[];
  addScheduleRow: string;
  submitButton: string;
  submittingButton: string;
  cancelButton: string;
  errorDuplicateName: string;
  errorGeneric: string;
};

export const createCourseDictionaries: Record<Locale, CreateCourseDictionary> = {
  en: {
    modalKicker: "New course",
    modalTitle: "Create a new course",
    close: "Close",
    examTypeLabel: "Exam type",
    examTypePlaceholder: "Select an exam type",
    courseTypeLabel: "Course type",
    courseTypePlaceholder: "Select a course type",
    courseTypeOptions: [
      "Session 1",
      "Session 2",
      "Session 3",
      "A1",
      "A2",
      "Listening & Reading Sprint",
      "Speaking Sprint",
      "Writing Sprint",
    ],
    teacherLabel: "Teacher",
    teacherPlaceholder: "No teacher assigned (optional)",
    startDateLabel: "Course start date",
    scheduleLabel: "Class schedule (EDT)",
    schedulePlaceholder: "e.g. 6:00 PM - 7:00 PM",
    weekdayLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    addScheduleRow: "Add another time",
    submitButton: "Create course",
    submittingButton: "Creating…",
    cancelButton: "Cancel",
    errorDuplicateName: "A course with this exact combination already exists.",
    errorGeneric: "Something went wrong. Please try again.",
  },
  zh: {
    modalKicker: "新课程",
    modalTitle: "创建新课程",
    close: "关闭",
    examTypeLabel: "考试类型",
    examTypePlaceholder: "请选择考试类型",
    courseTypeLabel: "课程类型",
    courseTypePlaceholder: "请选择课程类型",
    courseTypeOptions: ["一期", "二期", "三期", "A1", "A2", "听力阅读冲刺", "口语冲刺", "写作冲刺"],
    teacherLabel: "任课教师",
    teacherPlaceholder: "暂不指定（选填）",
    startDateLabel: "开课日期",
    scheduleLabel: "上课时间（加东时间）",
    schedulePlaceholder: "例如 18:00-19:00",
    weekdayLabels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    addScheduleRow: "添加一行",
    submitButton: "创建课程",
    submittingButton: "正在创建…",
    cancelButton: "取消",
    errorDuplicateName: "已存在完全相同组合的课程。",
    errorGeneric: "出错了，请重试。",
  },
  fr: {
    modalKicker: "Nouveau cours",
    modalTitle: "Créer un nouveau cours",
    close: "Fermer",
    examTypeLabel: "Type d'examen",
    examTypePlaceholder: "Sélectionnez un type d'examen",
    courseTypeLabel: "Type de cours",
    courseTypePlaceholder: "Sélectionnez un type de cours",
    courseTypeOptions: [
      "Session 1",
      "Session 2",
      "Session 3",
      "A1",
      "A2",
      "Sprint écoute et lecture",
      "Sprint expression orale",
      "Sprint expression écrite",
    ],
    teacherLabel: "Enseignant",
    teacherPlaceholder: "Aucun enseignant assigné (facultatif)",
    startDateLabel: "Date de début du cours",
    scheduleLabel: "Horaire des cours (EDT)",
    schedulePlaceholder: "ex. 18h00 - 19h00",
    weekdayLabels: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    addScheduleRow: "Ajouter un autre horaire",
    submitButton: "Créer le cours",
    submittingButton: "Création…",
    cancelButton: "Annuler",
    errorDuplicateName: "Un cours avec exactement cette combinaison existe déjà.",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export type CourseDetailDictionary = {
  backToCourses: string;
  comingSoon: string;
  notFoundTitle: string;
  notFoundBody: string;
  materialsTitle: string;
  liveClassTitle: string;
  recordingTitle: string;
  attandanceTitle: string;
  studentsTitle: string;
  noStudents: string;
  updateButton: string;
};

export const courseDetailDictionaries: Record<Locale, CourseDetailDictionary> = {
  en: {
    backToCourses: "Back to courses",
    comingSoon: "Course details are coming soon.",
    notFoundTitle: "Course not found",
    notFoundBody: "This course may have been removed or archived.",
    materialsTitle: "Course materials",
    liveClassTitle: "Live class link",
    recordingTitle: "Recording playback",
    attandanceTitle: "Attendance",
    studentsTitle: "Student list",
    noStudents: "No students enrolled yet.",
    updateButton: "Update",
  },
  zh: {
    backToCourses: "返回课程列表",
    comingSoon: "课程详情即将上线。",
    notFoundTitle: "未找到该课程",
    notFoundBody: "该课程可能已被删除或归档。",
    materialsTitle: "讲义",
    liveClassTitle: "直播课入口",
    recordingTitle: "录屏回放",
    attandanceTitle: "学生考勤",
    studentsTitle: "学生列表",
    noStudents: "暂无学生加入。",
    updateButton: "更新",
  },
  fr: {
    backToCourses: "Retour au tableau de cours",
    comingSoon: "Les détails du cours arrivent bientôt.",
    notFoundTitle: "Cours introuvable",
    notFoundBody: "Ce cours a peut-être été supprimé ou archivé.",
    materialsTitle: "Supports de cours",
    liveClassTitle: "Lien du cours en direct",
    recordingTitle: "Rediffusion",
    attandanceTitle: "Présence",
    studentsTitle: "Liste des étudiants",
    noStudents: "Aucun étudiant inscrit pour le moment.",
    updateButton: "Mettre à jour",
  },
};

export type AddTeacherDictionary = {
  addTeacherButton: string;
  modalKicker: string;
  modalTitle: string;
  close: string;
  teacherLabel: string;
  teacherPlaceholder: string;
  submitButton: string;
  submittingButton: string;
  cancelButton: string;
  errorGeneric: string;
};

export const addTeacherDictionaries: Record<Locale, AddTeacherDictionary> = {
  en: {
    addTeacherButton: "Add teacher",
    modalKicker: "Assign teacher",
    modalTitle: "Add a teacher to this course",
    close: "Close",
    teacherLabel: "Teacher",
    teacherPlaceholder: "Select a teacher",
    submitButton: "Add teacher",
    submittingButton: "Adding…",
    cancelButton: "Cancel",
    errorGeneric: "Something went wrong. Please try again.",
  },
  zh: {
    addTeacherButton: "添加老师",
    modalKicker: "指定老师",
    modalTitle: "为该课程添加老师",
    close: "关闭",
    teacherLabel: "老师",
    teacherPlaceholder: "请选择老师",
    submitButton: "添加老师",
    submittingButton: "正在添加…",
    cancelButton: "取消",
    errorGeneric: "出错了，请重试。",
  },
  fr: {
    addTeacherButton: "Ajouter un enseignant",
    modalKicker: "Assigner un enseignant",
    modalTitle: "Ajouter un enseignant à ce cours",
    close: "Fermer",
    teacherLabel: "Enseignant",
    teacherPlaceholder: "Sélectionnez un enseignant",
    submitButton: "Ajouter l'enseignant",
    submittingButton: "Ajout…",
    cancelButton: "Annuler",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export type RemoveTeacherDictionary = {
  modalTitle: string;
  bodyPrefix: string;
  bodySuffix: string;
  deleteButton: string;
  deletingButton: string;
  cancelButton: string;
  errorGeneric: string;
};

export const removeTeacherDictionaries: Record<Locale, RemoveTeacherDictionary> = {
  en: {
    modalTitle: "Remove teacher",
    bodyPrefix: "Remove ",
    bodySuffix: " from this course?",
    deleteButton: "Delete",
    deletingButton: "Removing…",
    cancelButton: "Cancel",
    errorGeneric: "Something went wrong. Please try again.",
  },
  zh: {
    modalTitle: "移除老师",
    bodyPrefix: "确定要将 ",
    bodySuffix: " 从该课程移除吗？",
    deleteButton: "删除",
    deletingButton: "正在移除…",
    cancelButton: "取消",
    errorGeneric: "出错了，请重试。",
  },
  fr: {
    modalTitle: "Retirer l'enseignant",
    bodyPrefix: "Retirer ",
    bodySuffix: " de ce cours ?",
    deleteButton: "Supprimer",
    deletingButton: "Suppression…",
    cancelButton: "Annuler",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export type ManageStudentsDictionary = {
  editButtonLabel: string;
  modalKicker: string;
  modalTitle: string;
  close: string;
  enrolledSectionTitle: string;
  noStudents: string;
  removeAriaLabel: string;
  editGuaranteeAriaLabel: string;
  guaranteedLabel: string;
  addSectionTitle: string;
  studentPlaceholder: string;
  allEnrolledMessage: string;
  addButton: string;
  addingButton: string;
  doneButton: string;
  errorGeneric: string;
};

export const manageStudentsDictionaries: Record<Locale, ManageStudentsDictionary> = {
  en: {
    editButtonLabel: "Manage students",
    modalKicker: "Manage students",
    modalTitle: "Manage students for this course",
    close: "Close",
    enrolledSectionTitle: "Enrolled students",
    noStudents: "No students enrolled yet.",
    removeAriaLabel: "Remove student",
    editGuaranteeAriaLabel: "Edit guaranteed-pass status",
    guaranteedLabel: "Guaranteed pass",
    addSectionTitle: "Add a student",
    studentPlaceholder: "Select a student",
    allEnrolledMessage: "All students are already enrolled.",
    addButton: "Add",
    addingButton: "Adding…",
    doneButton: "Done",
    errorGeneric: "Something went wrong. Please try again.",
  },
  zh: {
    editButtonLabel: "管理学生",
    modalKicker: "管理学生",
    modalTitle: "管理该课程的学生",
    close: "关闭",
    enrolledSectionTitle: "已加入的学生",
    noStudents: "暂无学生加入。",
    removeAriaLabel: "移除学生",
    editGuaranteeAriaLabel: "编辑保过课权限",
    guaranteedLabel: "保过课",
    addSectionTitle: "添加学生",
    studentPlaceholder: "请选择学生",
    allEnrolledMessage: "所有学生均已加入该课程。",
    addButton: "添加",
    addingButton: "正在添加…",
    doneButton: "完成",
    errorGeneric: "出错了，请重试。",
  },
  fr: {
    editButtonLabel: "Gérer les étudiants",
    modalKicker: "Gérer les étudiants",
    modalTitle: "Gérer les étudiants de ce cours",
    close: "Fermer",
    enrolledSectionTitle: "Étudiants inscrits",
    noStudents: "Aucun étudiant inscrit pour le moment.",
    removeAriaLabel: "Retirer l'étudiant",
    editGuaranteeAriaLabel: "Modifier le statut de réussite garantie",
    guaranteedLabel: "Réussite garantie",
    addSectionTitle: "Ajouter un étudiant",
    studentPlaceholder: "Sélectionnez un étudiant",
    allEnrolledMessage: "Tous les étudiants sont déjà inscrits.",
    addButton: "Ajouter",
    addingButton: "Ajout…",
    doneButton: "Terminé",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export type AttendanceRecordDictionary = {
  addButton: string;
  modalKicker: string;
  modalTitle: string;
  close: string;
  attendanceLabel: string;
  homeworkLabel: string;
  sessionsLabel: string;
  classRowLabel: string;
  homeworkRowLabel: string;
  submitButton: string;
  submittingButton: string;
  cancelButton: string;
  errorGeneric: string;
  alreadyCreatedHint: string;
  deleteTableButton: string;
  deleteModalTitle: string;
  deleteModalBodyPrefix: string;
  deleteModalBodySuffix: string;
  deleteButton: string;
  deletingButton: string;
};

export const attendanceRecordDictionaries: Record<Locale, AttendanceRecordDictionary> = {
  en: {
    addButton: "Create a record",
    modalKicker: "New record",
    modalTitle: "Create an attendance record",
    close: "Close",
    attendanceLabel: "Attendance",
    homeworkLabel: "Homework",
    sessionsLabel: "Sessions",
    classRowLabel: "Class {n}",
    homeworkRowLabel: "Homework {n}",
    submitButton: "Create",
    submittingButton: "Creating…",
    cancelButton: "Cancel",
    errorGeneric: "Something went wrong. Please try again.",
    alreadyCreatedHint: "(already created)",
    deleteTableButton: "Delete table",
    deleteModalTitle: "Delete this table?",
    deleteModalBodyPrefix: "This will permanently delete every ",
    deleteModalBodySuffix: " record for this course, for every student and every session. This cannot be undone.",
    deleteButton: "Delete",
    deletingButton: "Deleting…",
  },
  zh: {
    addButton: "创建记录",
    modalKicker: "新建记录",
    modalTitle: "创建考勤记录",
    close: "关闭",
    attendanceLabel: "出勤",
    homeworkLabel: "作业",
    sessionsLabel: "课时数",
    classRowLabel: "第{n}课",
    homeworkRowLabel: "第{n}次作业",
    submitButton: "创建",
    submittingButton: "正在创建…",
    cancelButton: "取消",
    errorGeneric: "出错了，请重试。",
    alreadyCreatedHint: "（已创建）",
    deleteTableButton: "删除表格",
    deleteModalTitle: "删除该表格？",
    deleteModalBodyPrefix: "该课程所有学生、所有课时/次数的",
    deleteModalBodySuffix: "记录都将被永久删除，且无法恢复。",
    deleteButton: "删除",
    deletingButton: "正在删除…",
  },
  fr: {
    addButton: "Créer un enregistrement",
    modalKicker: "Nouvel enregistrement",
    modalTitle: "Créer un relevé de présence",
    close: "Fermer",
    attendanceLabel: "Présence",
    homeworkLabel: "Devoirs",
    sessionsLabel: "Séances",
    classRowLabel: "Cours {n}",
    homeworkRowLabel: "Devoir {n}",
    submitButton: "Créer",
    submittingButton: "Création…",
    cancelButton: "Annuler",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
    alreadyCreatedHint: "(déjà créé)",
    deleteTableButton: "Supprimer le tableau",
    deleteModalTitle: "Supprimer ce tableau ?",
    deleteModalBodyPrefix: "Cela supprimera définitivement tous les enregistrements de ",
    deleteModalBodySuffix:
      " pour ce cours, pour tous les étudiants et toutes les séances. Cette action est irréversible.",
    deleteButton: "Supprimer",
    deletingButton: "Suppression…",
  },
};

export type CourseMaterialsDictionary = {
  noMaterials: string;
  uploadButton: string;
  uploadingButton: string;
  deleteAriaLabel: string;
  errorGeneric: string;
  fileTooLarge: string;
};

export const courseMaterialsDictionaries: Record<Locale, CourseMaterialsDictionary> = {
  en: {
    noMaterials: "No materials uploaded yet.",
    uploadButton: "Upload file",
    uploadingButton: "Uploading…",
    deleteAriaLabel: "Delete material",
    errorGeneric: "Something went wrong. Please try again.",
    fileTooLarge: "File exceeds the 25MB upload limit.",
  },
  zh: {
    noMaterials: "暂无讲义。",
    uploadButton: "上传文件",
    uploadingButton: "正在上传…",
    deleteAriaLabel: "删除讲义",
    errorGeneric: "出错了，请重试。",
    fileTooLarge: "文件超过25MB上传限制。",
  },
  fr: {
    noMaterials: "Aucun support de cours pour le moment.",
    uploadButton: "Téléverser un fichier",
    uploadingButton: "Téléversement…",
    deleteAriaLabel: "Supprimer le support",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
    fileTooLarge: "Le fichier dépasse la limite de 25 Mo.",
  },
};

export type ReservationDictionary = {
  eyebrowPrefix: string;
  titleDefault: string;
  titleViewWeek: string;
  subtitleDefaultSuffix: string;
  subtitleViewSuffix: string;

  weekNavPrev: string;
  weekNavNext: string;
  weekNavPrevAria: string;
  weekNavNextAria: string;
  weekNavAria: string;
  weekNavBackToCurrent: string;

  owlKicker: string;
  owlNotLoggedInPrefix: string;
  owlNotLoggedInLink: string;
  owlNotLoggedInSuffix: string;
  owlCurrentWeekView: string;
  owlAllDaysBooked: string;
  owlWeekLabelFallback: string;
  owlHaveOnePick: string;
  owlComeBackFallback: string;
  owlHaveRemaining: string;
  owlHavePausedGap: string;
  owlHaveReopensMonday: string;
  owlNoneOnePickWeek: string;
  owlNoneOnePickDay: string;
  owlNonePausedGap: string;
  owlNoneClosed: string;
  owlSummarizeSuffix: string;

  gridCompleted: string;
  gridYourBooking: string;
  gridPast: string;
  gridBooked: string;
  gridOpen: string;
  gridLocked: string;
  gridSelectTime: string;
  gridViewOnly: string;
  gridSelectedTime: string;
  gridTopicLabel: string;
  gridCourseLabel: string;
  gridReservedAs: string;
  gridFullNameLabel: string;
  gridWechatLabel: string;
  gridMissing: string;
  gridIdentityHelp: string;
  gridConfirmDetails: string;
  gridNameWechatNote: string;
  gridErrConfirmIdentity: string;
  gridErrIdentityRequired: string;
  gridErrLoginAgain: string;
  gridErrSlotNotGenerated: string;
  gridErrReserveFailed: string;
  gridSuccessReserved: string;
  gridErrNetwork: string;
  gridConfirmFinal: string;
  gridReserving: string;
  gridYesReserve: string;
  gridGoBack: string;
  gridReserveThisSlot: string;
  gridBookedSlot: string;
  gridStudentLabel: string;
  gridNotAvailable: string;
  gridClose: string;
  gridReservationDetailsAria: string;
};

export const reservationDictionaries: Record<Locale, ReservationDictionary> = {
  en: {
    eyebrowPrefix: "Toronto time",
    titleDefault: "Reserve next week",
    titleViewWeek: "View week",
    subtitleDefaultSuffix: "30-minute office hours",
    subtitleViewSuffix: "read-only — booking is open for next week only",

    weekNavPrev: "← Prev",
    weekNavNext: "Next →",
    weekNavPrevAria: "Previous week",
    weekNavNextAria: "Next week",
    weekNavAria: "Calendar week navigation",
    weekNavBackToCurrent: "Back to current bookable week",

    owlKicker: "Owl note",
    owlNotLoggedInPrefix: "For instructors to view all the reservations, but no edit. Student, please ",
    owlNotLoggedInLink: "log in first",
    owlNotLoggedInSuffix: " to book a timeslot.",
    owlCurrentWeekView: "Here is the list of slots you reserved:",
    owlAllDaysBooked:
      "Whoa — you booked **all five days**! 🦉 You've cleaned out the whole nest; there is literally nothing left for you to peck at. Go rest those wings — **see you in class {weekLabel}**. 🪺",
    owlWeekLabelFallback: "next week",
    owlHaveOnePick:
      "You have **{summary}**. That is your one pick this week — please come back **{comeBackLabel} at noon** to book another.",
    owlComeBackFallback: "Thursday",
    owlHaveRemaining: "You have **{summary}**. You can still book **one slot per remaining day**.",
    owlHavePausedGap: "You have **{summary}**. Booking is **paused until Thursday noon**.",
    owlHaveReopensMonday: "You have **{summary}**. Booking reopens **Monday at noon**.",
    owlNoneOnePickWeek:
      "You may pick **one timeslot in the whole week**. Come back **Thursday and after** to pick other dates.",
    owlNoneOnePickDay:
      "It is **Thursday and after**. You may pick **one timeslot per day** for the remaining dates.",
    owlNonePausedGap: "Booking is **paused until Thursday noon**. You can still review the calendar now.",
    owlNoneClosed: "Booking is **closed right now**. Come back **Monday at noon**.",
    owlSummarizeSuffix: "{base} +{more} more",

    gridCompleted: "✓ Completed",
    gridYourBooking: "✓ Your booking",
    gridPast: "Past",
    gridBooked: "Booked",
    gridOpen: "Open",
    gridLocked: "Locked",
    gridSelectTime: "Select time",
    gridViewOnly: "View only",
    gridSelectedTime: "Selected time",
    gridTopicLabel: "Topic",
    gridCourseLabel: "Course",
    gridReservedAs: "Reserved as",
    gridFullNameLabel: "Full name",
    gridWechatLabel: "WeChat ID",
    gridMissing: "Missing",
    gridIdentityHelp: "Can't edit here. If you want to modify them, use the **View full information** button.",
    gridConfirmDetails: "Confirm these details for my reservation.",
    gridNameWechatNote: "Name and WeChat come from your account.",
    gridErrConfirmIdentity: "Please confirm your full name and WeChat ID before reserving.",
    gridErrIdentityRequired: "Your full name and WeChat ID are required before booking.",
    gridErrLoginAgain: "Please log in again before reserving a slot.",
    gridErrSlotNotGenerated: "This slot has not been generated in the database yet.",
    gridErrReserveFailed: "Could not reserve this slot.",
    gridSuccessReserved: "Reserved. Your slot is saved.",
    gridErrNetwork: "Could not reach the reservation server.",
    gridConfirmFinal:
      "This booking is **final** — you won't be able to change or move it yourself. Please double-check the **day, time, topic, and course** below.",
    gridReserving: "Reserving...",
    gridYesReserve: "Yes, reserve it",
    gridGoBack: "Go back",
    gridReserveThisSlot: "Reserve this slot",
    gridBookedSlot: "Booked slot",
    gridStudentLabel: "Student",
    gridNotAvailable: "N/A",
    gridClose: "Close",
    gridReservationDetailsAria: "Reservation details",
  },
  zh: {
    eyebrowPrefix: "多伦多时间",
    titleDefault: "预约下周时段",
    titleViewWeek: "查看本周",
    subtitleDefaultSuffix: "30分钟答疑时段",
    subtitleViewSuffix: "仅供查看——预约仅开放下周时段",

    weekNavPrev: "← 上一周",
    weekNavNext: "下一周 →",
    weekNavPrevAria: "上一周",
    weekNavNextAria: "下一周",
    weekNavAria: "日历周导航",
    weekNavBackToCurrent: "返回当前可预约周",

    owlKicker: "猫头鹰提醒",
    owlNotLoggedInPrefix: "请先 ",
    owlNotLoggedInLink: "登陆",
    owlNotLoggedInSuffix: "，然后才能预约时间。",
    owlCurrentWeekView: "这是你已预约的时间段列表：",
    owlAllDaysBooked:
      "哇——你把 **五天全约满** 了！🦉 整个窝都被你掏空了，这儿真的没啥可叼的了。回去歇歇翅膀吧，**{weekLabel} 课上见**。🪺",
    owlWeekLabelFallback: "下周",
    owlHaveOnePick: "你已预约 **{summary}**。本周只能选择一个时间段，请在 **{comeBackLabel} 中午** 回来预约其他日期。",
    owlComeBackFallback: "周四",
    owlHaveRemaining: "你已预约 **{summary}**。剩余日期仍可 **每天预约一个时间段**。",
    owlHavePausedGap: "你已预约 **{summary}**。预约 **暂停到周四中午**。",
    owlHaveReopensMonday: "你已预约 **{summary}**。预约将在 **周一中午** 重新开放。",
    owlNoneOnePickWeek: "本周只能选择 **一个时间段**。请在 **周四或之后** 回来选择其他日期。",
    owlNoneOnePickDay: "现在是 **周四或之后**。你可以为剩余日期选择 **每天一个时间段**。",
    owlNonePausedGap: "预约会 **暂停到周四中午**，现在可以先查看日历。",
    owlNoneClosed: "现在 **暂时不能预约**。请在 **周一中午** 回来。",
    owlSummarizeSuffix: "{base} 等 {more} 个",

    gridCompleted: "✓ 已完成",
    gridYourBooking: "✓ 已预约",
    gridPast: "已过期",
    gridBooked: "已预约",
    gridOpen: "可查看",
    gridLocked: "已锁定",
    gridSelectTime: "选择时间",
    gridViewOnly: "仅供查看",
    gridSelectedTime: "已选时间",
    gridTopicLabel: "主题",
    gridCourseLabel: "课程",
    gridReservedAs: "预约信息",
    gridFullNameLabel: "姓名",
    gridWechatLabel: "微信号",
    gridMissing: "缺失",
    gridIdentityHelp: "此处无法修改。如需更改，请使用 **查看完整信息** 按钮。",
    gridConfirmDetails: "确认以上信息用于本次预约。",
    gridNameWechatNote: "姓名和微信号来自您的账户。",
    gridErrConfirmIdentity: "预约前请先确认您的姓名和微信号。",
    gridErrIdentityRequired: "预约前需要提供姓名和微信号。",
    gridErrLoginAgain: "请重新登录后再预约时间段。",
    gridErrSlotNotGenerated: "该时间段尚未在数据库中生成。",
    gridErrReserveFailed: "无法预约该时间段。",
    gridSuccessReserved: "预约成功，您的时间段已保存。",
    gridErrNetwork: "无法连接预约服务器。",
    gridConfirmFinal: "此预约为 **最终确认** ——提交后将无法自行更改或取消。请仔细核对以下 **日期、时间、主题和课程**。",
    gridReserving: "正在预约…",
    gridYesReserve: "是的，确认预约",
    gridGoBack: "返回",
    gridReserveThisSlot: "预约此时间段",
    gridBookedSlot: "已预约时间段",
    gridStudentLabel: "学生",
    gridNotAvailable: "无",
    gridClose: "关闭",
    gridReservationDetailsAria: "预约详情",
  },
  fr: {
    eyebrowPrefix: "Heure de Toronto",
    titleDefault: "Réserver la semaine prochaine",
    titleViewWeek: "Voir la semaine",
    subtitleDefaultSuffix: "Créneaux de 30 minutes",
    subtitleViewSuffix: "lecture seule — les réservations ne sont ouvertes que pour la semaine prochaine",

    weekNavPrev: "← Précédent",
    weekNavNext: "Suivant →",
    weekNavPrevAria: "Semaine précédente",
    weekNavNextAria: "Semaine suivante",
    weekNavAria: "Navigation des semaines du calendrier",
    weekNavBackToCurrent: "Retour à la semaine réservable actuelle",

    owlKicker: "Remarque du hibou",
    owlNotLoggedInPrefix:
      "Pour les instructeurs : vue sur toutes les réservations, sans modification possible. Étudiant, merci de d'abord ",
    owlNotLoggedInLink: "vous connecter",
    owlNotLoggedInSuffix: " pour réserver un créneau.",
    owlCurrentWeekView: "Voici la liste des créneaux que vous avez réservés :",
    owlAllDaysBooked:
      "Waouh — vous avez réservé **les cinq jours** ! 🦉 Le nid est complètement vidé, il ne reste plus rien à picorer ici. Allez reposer vos ailes — **à bientôt en cours {weekLabel}**. 🪺",
    owlWeekLabelFallback: "la semaine prochaine",
    owlHaveOnePick:
      "Vous avez **{summary}**. C'est votre unique choix pour la semaine — merci de revenir **{comeBackLabel} à midi** pour en réserver un autre.",
    owlComeBackFallback: "jeudi",
    owlHaveRemaining: "Vous avez **{summary}**. Vous pouvez encore réserver **un créneau par jour restant**.",
    owlHavePausedGap: "Vous avez **{summary}**. Les réservations sont **suspendues jusqu'à jeudi midi**.",
    owlHaveReopensMonday: "Vous avez **{summary}**. Les réservations rouvrent **lundi à midi**.",
    owlNoneOnePickWeek:
      "Vous pouvez choisir **un seul créneau pour toute la semaine**. Revenez **jeudi ou après** pour choisir d'autres dates.",
    owlNoneOnePickDay:
      "Nous sommes **jeudi ou après**. Vous pouvez choisir **un créneau par jour** pour les dates restantes.",
    owlNonePausedGap:
      "Les réservations sont **suspendues jusqu'à jeudi midi**. Vous pouvez déjà consulter le calendrier.",
    owlNoneClosed: "Les réservations sont **fermées pour le moment**. Revenez **lundi à midi**.",
    owlSummarizeSuffix: "{base} et {more} de plus",

    gridCompleted: "✓ Terminé",
    gridYourBooking: "✓ Votre réservation",
    gridPast: "Passé",
    gridBooked: "Réservé",
    gridOpen: "Ouvert",
    gridLocked: "Verrouillé",
    gridSelectTime: "Choisir l'heure",
    gridViewOnly: "Lecture seule",
    gridSelectedTime: "Heure sélectionnée",
    gridTopicLabel: "Sujet",
    gridCourseLabel: "Cours",
    gridReservedAs: "Réservé en tant que",
    gridFullNameLabel: "Nom complet",
    gridWechatLabel: "Identifiant WeChat",
    gridMissing: "Manquant",
    gridIdentityHelp: "Impossible de modifier ici. Pour les changer, utilisez le bouton **Voir toutes les informations**.",
    gridConfirmDetails: "Je confirme ces informations pour ma réservation.",
    gridNameWechatNote: "Le nom et l'identifiant WeChat proviennent de votre compte.",
    gridErrConfirmIdentity: "Veuillez confirmer votre nom complet et votre identifiant WeChat avant de réserver.",
    gridErrIdentityRequired: "Votre nom complet et votre identifiant WeChat sont requis avant de réserver.",
    gridErrLoginAgain: "Veuillez vous reconnecter avant de réserver un créneau.",
    gridErrSlotNotGenerated: "Ce créneau n'a pas encore été généré dans la base de données.",
    gridErrReserveFailed: "Impossible de réserver ce créneau.",
    gridSuccessReserved: "Réservé. Votre créneau est enregistré.",
    gridErrNetwork: "Impossible de joindre le serveur de réservation.",
    gridConfirmFinal:
      "Cette réservation est **définitive** — vous ne pourrez pas la modifier ou la déplacer vous-même. Veuillez vérifier **le jour, l'heure, le sujet et le cours** ci-dessous.",
    gridReserving: "Réservation en cours…",
    gridYesReserve: "Oui, réserver",
    gridGoBack: "Retour",
    gridReserveThisSlot: "Réserver ce créneau",
    gridBookedSlot: "Créneau réservé",
    gridStudentLabel: "Étudiant",
    gridNotAvailable: "N/A",
    gridClose: "Fermer",
    gridReservationDetailsAria: "Détails de la réservation",
  },
};

export type ManageDictionary = {
  eyebrow: string;
  title: string;
  subtitle: string;
  reservationsSectionTitle: string;
  timeSlotsSectionTitle: string;

  resvErrSlotTaken: string;
  resvErrStudentDayTaken: string;
  resvErrExamTypeRequired: string;
  resvErrGeneric: string;
  resvUpcomingWeek: string;
  resvViewingWeek: string;
  resvCountSingular: string;
  resvCountPlural: string;
  resvLoadingWeek: string;
  resvNoSlotsGenerated: string;
  resvUnknownStudent: string;
  resvAddEntry: string;
  resvAddReservation: string;
  resvEditReservationKicker: string;
  resvClose: string;
  resvReservedBy: string;
  resvNameLabel: string;
  resvWechatLabel: string;
  resvEmailLabel: string;
  resvPhoneLabel: string;
  resvStudentLabel: string;
  resvSelectStudentPlaceholder: string;
  resvNoStudentsFound: string;
  resvChooseStudentError: string;
  resvSaving: string;
  resvSaveChanges: string;
  resvDelete: string;
  resvCancel: string;

  toolsLoginAgain: string;
  toolsPreviewLoadFailed: string;
  toolsNetworkError: string;
  toolsActionFailed: string;
  toolsGeneratedResult: string;
  toolsCleanedResult: string;
  toolsCsvKicker: string;
  toolsGenerateTitle: string;
  toolsGenerateDesc: string;
  toolsLoadingPreview: string;
  toolsPreviewGeneratedSlots: string;
  toolsPastMonthsKicker: string;
  toolsCleanupTitle: string;
  toolsCleanupDesc: string;
  toolsShowPastSlots: string;
  toolsGenerationPreviewKicker: string;
  toolsCleanupPreviewKicker: string;
  toolsGeneratedWeeksTitle: string;
  toolsPastSlotsSafeTitle: string;
  toolsWorking: string;
  toolsConfirmGeneration: string;
  toolsAllWeeksExist: string;
  toolsConfirmCleanup: string;
  toolsNoTargetWeeks: string;
  toolsNewWeeksSingular: string;
  toolsNewWeeksPlural: string;
  toolsAllWeeksExistNote: string;
  toolsWeekOf: string;
  toolsAlreadyExists: string;
  toolsSlotsCount: string;
  toolsExistsTitle: string;
  toolsNoPastSlots: string;
  toolsSlotRowsBefore: string;
  toolsMonthLabel: string;
  toolsShowingFirst60: string;
};

export const manageDictionaries: Record<Locale, ManageDictionary> = {
  en: {
    eyebrow: "Admin tools",
    title: "Manage",
    subtitle: "Review who reserved each slot for the upcoming week, and manage the CSV-generated time slots.",
    reservationsSectionTitle: "Reservations",
    timeSlotsSectionTitle: "Time slots",

    resvErrSlotTaken: "This slot is already reserved.",
    resvErrStudentDayTaken: "That student already has a reservation on this day.",
    resvErrExamTypeRequired: "Please choose TEF or TCF for this Friday slot.",
    resvErrGeneric: "Something went wrong.",
    resvUpcomingWeek: "Upcoming bookable week",
    resvViewingWeek: "Viewing week",
    resvCountSingular: "{n} reservation",
    resvCountPlural: "{n} reservations",
    resvLoadingWeek: "Loading the week…",
    resvNoSlotsGenerated:
      "No slots generated for this week. Use “Generate next two months” first, or pick another week.",
    resvUnknownStudent: "Unknown student",
    resvAddEntry: "+ Add entry",
    resvAddReservation: "Add reservation",
    resvEditReservationKicker: "Edit reservation",
    resvClose: "Close",
    resvReservedBy: "Reserved by",
    resvNameLabel: "Name",
    resvWechatLabel: "WeChat",
    resvEmailLabel: "Email",
    resvPhoneLabel: "Phone",
    resvStudentLabel: "Student",
    resvSelectStudentPlaceholder: "Select a student…",
    resvNoStudentsFound: "No students found",
    resvChooseStudentError: "Please choose a student.",
    resvSaving: "Saving…",
    resvSaveChanges: "Save changes",
    resvDelete: "Delete",
    resvCancel: "Cancel",

    toolsLoginAgain: "Please log in again before using admin tools.",
    toolsPreviewLoadFailed: "Could not load preview.",
    toolsNetworkError: "Could not reach the backend admin API.",
    toolsActionFailed: "Admin action failed.",
    toolsGeneratedResult: "Generated {n} target weeks from the CSV schedule.",
    toolsCleanedResult: "Cleaned up {n} past slot rows.",
    toolsCsvKicker: "CSV to Supabase",
    toolsGenerateTitle: "Generate next two months",
    toolsGenerateDesc:
      "Reads **frontend/app/time-slots.csv** and previews the weeks before creating missing slot rows.",
    toolsLoadingPreview: "Loading preview...",
    toolsPreviewGeneratedSlots: "Preview generated slots",
    toolsPastMonthsKicker: "Past months",
    toolsCleanupTitle: "Clean up old slots",
    toolsCleanupDesc: "Shows all slot rows before the current month, then lets you confirm deletion.",
    toolsShowPastSlots: "Show past slots",
    toolsGenerationPreviewKicker: "Generation preview",
    toolsCleanupPreviewKicker: "Cleanup preview",
    toolsGeneratedWeeksTitle: "Generated weeks",
    toolsPastSlotsSafeTitle: "Past slots safe to erase",
    toolsWorking: "Working...",
    toolsConfirmGeneration: "Confirm generation",
    toolsAllWeeksExist: "All weeks already exist",
    toolsConfirmCleanup: "Confirm cleanup",
    toolsNoTargetWeeks: "No target weeks found for the next two months.",
    toolsNewWeeksSingular: "{n} new week to generate. Weeks already in the database are locked.",
    toolsNewWeeksPlural: "{n} new weeks to generate. Weeks already in the database are locked.",
    toolsAllWeeksExistNote: "Every week in this range already exists in the database — nothing to generate.",
    toolsWeekOf: "Week of **{week}**",
    toolsAlreadyExists: "Already exists",
    toolsSlotsCount: "{n} slots",
    toolsExistsTitle: "These slots already exist in the database and cannot be regenerated.",
    toolsNoPastSlots: "No past slots before {cutoff}.",
    toolsSlotRowsBefore: "**{n}** slot rows before {cutoff}",
    toolsMonthLabel: "Month **{month}**",
    toolsShowingFirst60: "Showing first 60 rows only.",
  },
  zh: {
    eyebrow: "管理工具",
    title: "管理",
    subtitle: "查看下周各时段的预约情况，并管理通过CSV生成的时间段。",
    reservationsSectionTitle: "预约",
    timeSlotsSectionTitle: "时间段",

    resvErrSlotTaken: "该时间段已被预约。",
    resvErrStudentDayTaken: "该学生当天已有预约。",
    resvErrExamTypeRequired: "请为周五的这个时段选择 TEF 或 TCF。",
    resvErrGeneric: "出现错误，请重试。",
    resvUpcomingWeek: "即将开放预约的一周",
    resvViewingWeek: "正在查看的一周",
    resvCountSingular: "{n} 个预约",
    resvCountPlural: "{n} 个预约",
    resvLoadingWeek: "正在加载本周…",
    resvNoSlotsGenerated: "本周尚未生成时间段。请先使用“生成未来两个月”，或选择其他周。",
    resvUnknownStudent: "未知学生",
    resvAddEntry: "+ 添加预约",
    resvAddReservation: "添加预约",
    resvEditReservationKicker: "编辑预约",
    resvClose: "关闭",
    resvReservedBy: "预约人",
    resvNameLabel: "姓名",
    resvWechatLabel: "微信号",
    resvEmailLabel: "邮箱",
    resvPhoneLabel: "电话",
    resvStudentLabel: "学生",
    resvSelectStudentPlaceholder: "选择学生…",
    resvNoStudentsFound: "未找到学生",
    resvChooseStudentError: "请选择一名学生。",
    resvSaving: "正在保存…",
    resvSaveChanges: "保存更改",
    resvDelete: "删除",
    resvCancel: "取消",

    toolsLoginAgain: "请重新登录后再使用管理工具。",
    toolsPreviewLoadFailed: "无法加载预览。",
    toolsNetworkError: "无法连接后台管理接口。",
    toolsActionFailed: "管理操作失败。",
    toolsGeneratedResult: "已根据CSV时间表生成 {n} 个目标周。",
    toolsCleanedResult: "已清理 {n} 条过期时间段记录。",
    toolsCsvKicker: "CSV 导入 Supabase",
    toolsGenerateTitle: "生成未来两个月",
    toolsGenerateDesc: "读取 **frontend/app/time-slots.csv**，在创建缺失的时间段记录前先预览各周内容。",
    toolsLoadingPreview: "正在加载预览…",
    toolsPreviewGeneratedSlots: "预览生成的时间段",
    toolsPastMonthsKicker: "过去的月份",
    toolsCleanupTitle: "清理旧时间段",
    toolsCleanupDesc: "显示当前月份之前的所有时间段记录，供确认后删除。",
    toolsShowPastSlots: "查看过期时间段",
    toolsGenerationPreviewKicker: "生成预览",
    toolsCleanupPreviewKicker: "清理预览",
    toolsGeneratedWeeksTitle: "已生成的周",
    toolsPastSlotsSafeTitle: "可安全清除的过期时间段",
    toolsWorking: "处理中…",
    toolsConfirmGeneration: "确认生成",
    toolsAllWeeksExist: "所有周已存在",
    toolsConfirmCleanup: "确认清理",
    toolsNoTargetWeeks: "未来两个月内没有找到目标周。",
    toolsNewWeeksSingular: "有 {n} 个新的一周待生成。数据库中已存在的周已锁定。",
    toolsNewWeeksPlural: "有 {n} 个新的周待生成。数据库中已存在的周已锁定。",
    toolsAllWeeksExistNote: "该范围内的所有周都已存在于数据库中——无需生成。",
    toolsWeekOf: "**{week}** 这一周",
    toolsAlreadyExists: "已存在",
    toolsSlotsCount: "{n} 个时间段",
    toolsExistsTitle: "这些时间段已存在于数据库中，无法重新生成。",
    toolsNoPastSlots: "{cutoff} 之前没有过期的时间段。",
    toolsSlotRowsBefore: "**{n}** 条时间段记录早于 {cutoff}",
    toolsMonthLabel: "**{month}** 月",
    toolsShowingFirst60: "仅显示前60条记录。",
  },
  fr: {
    eyebrow: "Outils d'administration",
    title: "Gérer",
    subtitle:
      "Consultez qui a réservé chaque créneau pour la semaine à venir, et gérez les créneaux générés depuis le CSV.",
    reservationsSectionTitle: "Réservations",
    timeSlotsSectionTitle: "Créneaux horaires",

    resvErrSlotTaken: "Ce créneau est déjà réservé.",
    resvErrStudentDayTaken: "Cet étudiant a déjà une réservation ce jour-là.",
    resvErrExamTypeRequired: "Veuillez choisir TEF ou TCF pour ce créneau du vendredi.",
    resvErrGeneric: "Une erreur s'est produite.",
    resvUpcomingWeek: "Semaine réservable à venir",
    resvViewingWeek: "Semaine consultée",
    resvCountSingular: "{n} réservation",
    resvCountPlural: "{n} réservations",
    resvLoadingWeek: "Chargement de la semaine…",
    resvNoSlotsGenerated:
      "Aucun créneau généré pour cette semaine. Utilisez d'abord « Générer les deux prochains mois », ou choisissez une autre semaine.",
    resvUnknownStudent: "Étudiant inconnu",
    resvAddEntry: "+ Ajouter une entrée",
    resvAddReservation: "Ajouter une réservation",
    resvEditReservationKicker: "Modifier la réservation",
    resvClose: "Fermer",
    resvReservedBy: "Réservé par",
    resvNameLabel: "Nom",
    resvWechatLabel: "WeChat",
    resvEmailLabel: "E-mail",
    resvPhoneLabel: "Téléphone",
    resvStudentLabel: "Étudiant",
    resvSelectStudentPlaceholder: "Sélectionner un étudiant…",
    resvNoStudentsFound: "Aucun étudiant trouvé",
    resvChooseStudentError: "Veuillez choisir un étudiant.",
    resvSaving: "Enregistrement…",
    resvSaveChanges: "Enregistrer les modifications",
    resvDelete: "Supprimer",
    resvCancel: "Annuler",

    toolsLoginAgain: "Veuillez vous reconnecter avant d'utiliser les outils d'administration.",
    toolsPreviewLoadFailed: "Impossible de charger l'aperçu.",
    toolsNetworkError: "Impossible de joindre l'API d'administration du serveur.",
    toolsActionFailed: "L'action d'administration a échoué.",
    toolsGeneratedResult: "{n} semaines cibles générées à partir du planning CSV.",
    toolsCleanedResult: "{n} anciens créneaux supprimés.",
    toolsCsvKicker: "CSV vers Supabase",
    toolsGenerateTitle: "Générer les deux prochains mois",
    toolsGenerateDesc:
      "Lit **frontend/app/time-slots.csv** et prévisualise les semaines avant de créer les créneaux manquants.",
    toolsLoadingPreview: "Chargement de l'aperçu…",
    toolsPreviewGeneratedSlots: "Prévisualiser les créneaux générés",
    toolsPastMonthsKicker: "Mois passés",
    toolsCleanupTitle: "Nettoyer les anciens créneaux",
    toolsCleanupDesc:
      "Affiche tous les créneaux antérieurs au mois en cours, puis vous permet de confirmer la suppression.",
    toolsShowPastSlots: "Afficher les créneaux passés",
    toolsGenerationPreviewKicker: "Aperçu de la génération",
    toolsCleanupPreviewKicker: "Aperçu du nettoyage",
    toolsGeneratedWeeksTitle: "Semaines générées",
    toolsPastSlotsSafeTitle: "Anciens créneaux à supprimer sans risque",
    toolsWorking: "Traitement en cours…",
    toolsConfirmGeneration: "Confirmer la génération",
    toolsAllWeeksExist: "Toutes les semaines existent déjà",
    toolsConfirmCleanup: "Confirmer le nettoyage",
    toolsNoTargetWeeks: "Aucune semaine cible trouvée pour les deux prochains mois.",
    toolsNewWeeksSingular:
      "{n} nouvelle semaine à générer. Les semaines déjà dans la base de données sont verrouillées.",
    toolsNewWeeksPlural:
      "{n} nouvelles semaines à générer. Les semaines déjà dans la base de données sont verrouillées.",
    toolsAllWeeksExistNote:
      "Toutes les semaines de cette période existent déjà dans la base de données — rien à générer.",
    toolsWeekOf: "Semaine du **{week}**",
    toolsAlreadyExists: "Existe déjà",
    toolsSlotsCount: "{n} créneaux",
    toolsExistsTitle: "Ces créneaux existent déjà dans la base de données et ne peuvent pas être régénérés.",
    toolsNoPastSlots: "Aucun créneau passé avant {cutoff}.",
    toolsSlotRowsBefore: "**{n}** créneaux avant {cutoff}",
    toolsMonthLabel: "Mois **{month}**",
    toolsShowingFirst60: "Affichage des 60 premières lignes seulement.",
  },
};
