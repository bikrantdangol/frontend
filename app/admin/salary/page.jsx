"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../../lib/context";
import { useLang } from "../../../lib/LangContext";
import { getTodayBS, daysInBSMonth } from "../../../lib/calendar";
import SalarySettingModal from "@/components/SalarySettingModal";

const MONTHS = [
  "बैशाख",
  "जेठ",
  "असार",
  "श्रावण",
  "भाद्र",
  "आश्विन",
  "कार्तिक",
  "मंसिर",
  "पुष",
  "माघ",
  "फाल्गुन",
  "चैत्र",
];

const YEARS = Array.from({ length: 10 }, (_, i) => String(2080 + i));

const API = process.env.NEXT_PUBLIC_API_URL || "https://mirmire.onrender.com";

// Number of days in a BS month (falls back to 30 if the calendar helper can't tell)
function daysIn(year, monthName) {
  const m = MONTHS.indexOf(monthName) + 1;
  try {
    return daysInBSMonth(Number(year), m) || 30;
  } catch {
    return 30;
  }
}

// Default date = today's BS year / month / day (same calendar helper the Settings page uses)
function getDefaultPeriod() {
  try {
    const today = getTodayBS();
    const first = Number(YEARS[0]);
    const last = Number(YEARS[YEARS.length - 1]);
    const year = String(Math.min(last, Math.max(first, Number(today.year))));
    const month = MONTHS[today.month - 1] || MONTHS[0];
    const day = Math.min(Math.max(1, Number(today.day) || 1), daysIn(year, month));
    return { month, year, day: String(day) };
  } catch {
    return { month: MONTHS[0], year: YEARS[0], day: "1" };
  }
}

const ROLE_COLORS = {
  manager: "bg-amber-100 text-amber-700 border-amber-200",
  collector: "bg-cyan-100 text-cyan-700 border-cyan-200",
  accountant: "bg-emerald-100 text-emerald-700 border-emerald-200",
  helper: "bg-violet-100 text-violet-700 border-violet-200",
  staff: "bg-pink-100 text-pink-700 border-pink-200",
};

const BANNER_STYLES = {
  error: "bg-red-50 border-red-200 text-red-700",
  success: "bg-emerald-50 border-emerald-200 text-emerald-700",
  warning: "bg-amber-50 border-amber-200 text-amber-700",
};

const TEXT = {
  en: {
    breadcrumbAdmin: "Admin",
    breadcrumbSalary: "Salary Management",
    pageTitle: "Salary Entry",
    pageDesc: "Set and manage monthly salaries for all staff",
    salarySettings: "Salary Settings",
    viewSheet: "View Salary Sheet",
    payPeriod: "Pay Period",
    monthLabel: "Month (BS)",
    yearLabel: "Year (BS)",
    dayLabel: "Day (BS)",
    totalStaff: "Total Staff",
    employees: "employees",
    totalPayroll: "Total Payroll",
    forMonth: (m) => `for ${m}`,
    bonusPool: "Bonus Pool",
    totalOvertime: "Total Overtime",
    disabled: "Disabled",
    tableTitle: "Staff Salary Table",
    tableDesc: "Edit salary, bonus and overtime hours per employee",
    loading: "Loading users…",
    loadingData: "Loading data…",
    noUsers: "No users found",
    colNum: "#",
    colName: "Name",
    colRole: "Role",
    colBaseSalary: "Base Salary (NPR)",
    colSSF: "Social Security Fund",
    colContribution: "Staff Contribution",
    colSSFOffice: "SSF Office",
    colBonus: "Bonus (NPR)",
    colOvertimeHrs: "Overtime (hrs)",
    colOvertimePay: "Overtime Pay",
    colTotal: "Total",
    colAction: "Action",
    grandTotal: "Grand Total",
    bonus: "Bonus",
    save: "Save",
    saving: "Saving…",
    receipt: "View Receipt",
    hr: "hr",
    hrs: "hrs",
    enableOt: "Enable OT rate",
    unsaved: "Unsaved changes — receipts show the last saved values",
    discardConfirm: "You have unsaved changes. Switch the pay period and discard them?",
    saved: (m, y) => `Salaries saved for ${m} ${y}.`,
    saveFailed: "Could not save salaries. Please try again.",
    loadFailed: "Could not load salary data. Please refresh and try again.",
    sessionExpired: "Your session has expired. Please log in again.",
    overtimeLoadFailed:
      "Overtime from attendance could not be loaded, so overtime hours show 0. Check the values before saving.",
    receiptNeedsSave: "Save this employee's salary before viewing the receipt.",
    receiptFailed: "Could not load the receipt. Please try again.",
    settingsSaved: "Salary settings saved.",
    settingsSaveFailed: "Could not save salary settings. Please try again.",
    sheetStorageFailed: "Could not open the sheet in this browser. Please try again.",
  },
  np: {
    breadcrumbAdmin: "एडमिन",
    breadcrumbSalary: "तलब व्यवस्थापन",
    pageTitle: "तलब प्रविष्टि",
    pageDesc: "सबै कर्मचारीको मासिक तलब सेट र व्यवस्थापन गर्नुस्",
    salarySettings: "तलब सेटिङ",
    viewSheet: "तलब पाना हेर्नुस्",
    payPeriod: "भुक्तानी अवधि",
    monthLabel: "महिना (बि.सं.)",
    yearLabel: "वर्ष (बि.सं.)",
    dayLabel: "गते (बि.सं.)",
    totalStaff: "कुल कर्मचारी",
    employees: "कर्मचारी",
    totalPayroll: "कुल तलब",
    forMonth: (m) => `महिना: ${m}`,
    bonusPool: "बोनस कोष",
    totalOvertime: "कुल ओभरटाइम",
    disabled: "अक्षम",
    tableTitle: "कर्मचारी तलब तालिका",
    tableDesc: "प्रत्येक कर्मचारीको तलब, बोनस र ओभरटाइम घण्टा सम्पादन गर्नुस्",
    loading: "प्रयोगकर्ता लोड हुँदैछ…",
    loadingData: "डेटा लोड हुँदैछ…",
    noUsers: "कुनै प्रयोगकर्ता भेटिएन",
    colNum: "क्र.सं.",
    colName: "नाम",
    colRole: "पद",
    colBaseSalary: "आधार तलब (रु.)",
    colSSF: "सामाजिक सुरक्षा कोष",
    colContribution: "कर्मचारी योगदान",
    colSSFOffice: "SSF कार्यालय",
    colBonus: "बोनस (रु.)",
    colOvertimeHrs: "ओभरटाइम (घण्टा)",
    colOvertimePay: "ओभरटाइम भुक्तानी",
    colTotal: "जम्मा",
    colAction: "कार्य",
    grandTotal: "महाजम्मा",
    bonus: "बोनस",
    save: "सुरक्षित",
    saving: "सुरक्षित गर्दै…",
    receipt: "रसिद हेर्नुहोस्",
    hr: "घण्टा",
    hrs: "घण्टा",
    enableOt: "ओभरटाइम दर सक्रिय गर्नुस्",
    unsaved: "सुरक्षित नगरिएका परिवर्तन — रसिदमा पछिल्लो सुरक्षित मान देखिन्छ",
    discardConfirm: "सुरक्षित नगरिएका परिवर्तन छन्। अवधि बदलेर ती हटाउने?",
    saved: (m, y) => `${m} ${y} को तलब सुरक्षित भयो।`,
    saveFailed: "तलब सुरक्षित गर्न सकिएन। फेरि प्रयास गर्नुहोस्।",
    loadFailed: "तलब डेटा लोड गर्न सकिएन। पेज रिफ्रेस गरी फेरि प्रयास गर्नुहोस्।",
    sessionExpired: "तपाईंको सत्र समाप्त भयो। कृपया फेरि लगइन गर्नुहोस्।",
    overtimeLoadFailed:
      "हाजिरीबाट ओभरटाइम लोड हुन सकेन, त्यसैले ओभरटाइम घण्टा ० देखिएको छ। सुरक्षित गर्नु अघि जाँच गर्नुहोस्।",
    receiptNeedsSave: "रसिद हेर्नु अघि यो कर्मचारीको तलब सुरक्षित गर्नुहोस्।",
    receiptFailed: "रसिद लोड गर्न सकिएन। फेरि प्रयास गर्नुहोस्।",
    settingsSaved: "तलब सेटिङ सुरक्षित भयो।",
    settingsSaveFailed: "तलब सेटिङ सुरक्षित गर्न सकिएन। फेरि प्रयास गर्नुहोस्।",
    sheetStorageFailed: "यो ब्राउजरमा पाना खोल्न सकिएन। फेरि प्रयास गर्नुहोस्।",
  },
};

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (value) =>
  Number(value || 0).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Same rounding the backend uses (2 decimals)
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// ── shared fetch helper ───────────────────────────────────────────────────────
async function apiFetch(path, token, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    throw new ApiError(
      body?.message || `Request failed (${res.status})`,
      res.status,
    );
  }
  return body;
}

// 401 -> session message, other 4xx -> the server's own message, else the fallback
function errorText(err, fallback, t) {
  if (err?.status === 401) return t.sessionExpired;
  if (err?.status >= 400 && err?.status < 500 && err.message) return err.message;
  return fallback;
}

const normalizeSettings = (data, fallback = {}) => ({
  bonusEnabled: Boolean(data?.bonusEnabled ?? fallback.bonusEnabled),
  bonusAmount: Number(data?.bonusAmount ?? fallback.bonusAmount) || 0,
  overtimeEnabled: Boolean(data?.overtimeEnabled ?? fallback.overtimeEnabled),
  overtimeRate: Number(data?.overtimeRate ?? fallback.overtimeRate) || 0,
});

// ── build overrides from users + overtime list ────────────────────────────────
// Bonus is intentionally NOT stored here: until the admin edits it (or it is loaded from a
// saved record) every row follows the current bonus setting.
function buildOverrides(users, overtimeList) {
  const overrides = {};
  users.forEach((u) => {
    const ot = overtimeList.find((o) => String(o._id) === String(u._id));
    overrides[u._id] = {
      salary: u.baseSalary || 0,
      overtimeHours: ot ? Number(ot.overtimeHours) || 0 : 0,
    };
  });
  return overrides;
}

// ─────────────────────────────────────────────────────────────────────────────
export default function SalaryPage() {
  const router = useRouter();
  const { token } = useApp();
  const { lang } = useLang();
  const t = TEXT[lang] || TEXT.en;

  const [selectedMonth, setSelectedMonth] = useState(() => getDefaultPeriod().month);
  const [selectedYear, setSelectedYear] = useState(() => getDefaultPeriod().year);
  const [selectedDay, setSelectedDay] = useState(() => getDefaultPeriod().day);
  const [salaryModal, setSalaryModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [banner, setBanner] = useState(null);
  const [userOverrides, setUserOverrides] = useState({});
  const [savedRows, setSavedRows] = useState({});
  const [settings, setSettings] = useState({
    bonusEnabled: false,
    bonusAmount: 0,
    overtimeEnabled: false,
    overtimeRate: 0,
  });

  // latest translations for async callbacks (so a language switch doesn't trigger a refetch)
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const bannerTimer = useRef(null);
  const clearBannerTimer = useCallback(() => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
  }, []);
  const showBanner = useCallback(
    (type, text, autoHideMs = 0) => {
      clearBannerTimer();
      setBanner({ type, text });
      if (autoHideMs)
        bannerTimer.current = setTimeout(() => setBanner(null), autoHideMs);
    },
    [clearBannerTimer],
  );
  useEffect(() => clearBannerTimer, [clearBannerTimer]);

  // ── 1. fetch salary config once ────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    apiFetch("/api/salary/config", token)
      .then((data) => {
        if (cancelled) return;
        if (data && !data.message) setSettings(normalizeSettings(data));
      })
      .catch((err) => {
        console.error("Failed to load salary config:", err);
        if (!cancelled)
          showBanner("error", errorText(err, tRef.current.loadFailed, tRef.current));
      });
    return () => {
      cancelled = true;
    };
  }, [token, showBanner]);

  // ── 2. fetch users + overtime + saved salaries (on mount and period change) ──
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const monthIndex = MONTHS.indexOf(selectedMonth) + 1;
        const [usersData, overtimeResult, savedMonthly] = await Promise.all([
          apiFetch("/api/users", token),
          // overtime is optional: a failure is reported but doesn't block the page
          apiFetch(
            `/api/salary/overtime?nepaliYear=${selectedYear}&nepaliMonth=${monthIndex}`,
            token,
          ).catch((err) => {
            console.error("Overtime load failed:", err);
            return null;
          }),
          // saved data must load, otherwise saving could silently overwrite a saved month
          apiFetch(
            `/api/salary/monthly?nepaliYear=${selectedYear}&nepaliMonth=${monthIndex}`,
            token,
          ),
        ]);
        if (cancelled) return;

        // same rule as the backend: only active, non-admin employees are paid
        const fetchedUsers = (usersData?.users || []).filter(
          (u) => !u.isAdmin && u.isActive !== false,
        );
        const overtimeList = Array.isArray(overtimeResult) ? overtimeResult : [];
        const saved = Array.isArray(savedMonthly) ? savedMonthly : [];

        const initialOverrides = buildOverrides(fetchedUsers, overtimeList);
        saved.forEach((record) => {
          initialOverrides[record.employee] = {
            ...initialOverrides[record.employee],
            salary: record.baseSalary,
            bonus: record.bonus,
            overtimeHours: record.overtimeHours,
          };
        });

        setUsers(fetchedUsers);
        setUserOverrides(initialOverrides);
        setSavedRows(
          Object.fromEntries(saved.map((record) => [String(record.employee), true])),
        );
        setDirty(false);
        if (overtimeResult === null)
          showBanner("warning", tRef.current.overtimeLoadFailed);
      } catch (err) {
        console.error("fetchAll error:", err);
        if (cancelled) return;
        setUsers([]);
        setUserOverrides({});
        setSavedRows({});
        showBanner("error", errorText(err, tRef.current.loadFailed, tRef.current));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, selectedMonth, selectedYear, showBanner]);

  // ── handlers ─────────────────────────────────────────────────────────────
  // Keep the raw typed text so a field can be cleared / typed with decimals; negatives are blocked.
  const handleOverride = (userId, field, rawValue) => {
    const value = rawValue !== "" && Number(rawValue) < 0 ? "0" : rawValue;
    setUserOverrides((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], [field]: value },
    }));
    setDirty(true);
  };

  const changePeriod = (setter) => (e) => {
    if (dirty && !window.confirm(t.discardConfirm)) return;
    setLoading(true);
    setDirty(false);
    setBanner(null);
    setter(e.target.value);
    // keep the day valid for the new month (e.g. 32 -> 30)
    const nextMonth = setter === setSelectedMonth ? e.target.value : selectedMonth;
    const nextYear = setter === setSelectedYear ? e.target.value : selectedYear;
    setSelectedDay((d) => String(Math.min(Number(d) || 1, daysIn(nextYear, nextMonth))));
  };

  // The day is only the date printed on the sheet: no reload, nothing to discard.
  const changeDay = (e) => setSelectedDay(e.target.value);

  // Salary formula is unchanged: salary - staffContribution + bonus + overtime.
  // Amounts are rounded to 2 decimals exactly like the backend so UI and saved totals match.
  const computeRow = (user) => {
    const ov = userOverrides[user._id] || {};
    const salary = Math.max(0, Number(ov.salary ?? user.baseSalary) || 0);
    const socialSecurityFund = round2(salary * 0.2);
    const staffContribution = round2(salary * 0.11);
    const bonus = settings.bonusEnabled
      ? Math.max(0, Number(ov.bonus ?? settings.bonusAmount) || 0)
      : 0;
    const overtimeHours = settings.overtimeEnabled
      ? Math.max(0, Number(ov.overtimeHours) || 0)
      : 0;
    const overtime =
      settings.overtimeEnabled && settings.overtimeRate > 0
        ? round2(overtimeHours * settings.overtimeRate)
        : 0;
    return {
      salary,
      baseSalary: salary,
      socialSecurityFund,
      staffContribution,
      // office share = SSF (20%) + staff contribution (11%); display only, not part of the total
      ssfOffice: round2(socialSecurityFund + staffContribution),
      bonus,
      overtime,
      overtimePay: overtime,
      overtimeHours,
      total: round2(salary - staffContribution + bonus + overtime),
    };
  };

  const computed = users.map((user) => ({ user, row: computeRow(user) }));
  const grandTotal = round2(computed.reduce((s, c) => s + c.row.total, 0));
  const totalBonus = round2(computed.reduce((s, c) => s + c.row.bonus, 0));
  const totalOvertimePay = round2(computed.reduce((s, c) => s + c.row.overtime, 0));

  const storeSheetData = (payload) => {
    try {
      sessionStorage.setItem("salarySheetData", JSON.stringify(payload));
      return true;
    } catch (err) {
      console.error("Could not store sheet data:", err);
      showBanner("error", t.sheetStorageFailed);
      return false;
    }
  };

  const handleViewSheet = () => {
    const payload = {
      mode: "sheet",
      month: selectedMonth,
      year: selectedYear,
      nepaliMonth: MONTHS.indexOf(selectedMonth) + 1,
      day: Number(selectedDay),
      settings,
      rows: computed.map(({ user: u, row }) => ({
        id: u._id,
        name: u.fullName,
        role: u.role,
        email: u.email,
        biometricId: u.biometricId,
        employeeId: u.employeeId,
        ...row,
      })),
    };
    if (storeSheetData(payload)) router.push("/admin/salary/sheet");
  };

  // Resolves to true when saved, false when the server rejected it (keeps the modal open).
  const handleSaveSettings = async (s) => {
    try {
      const savedConfig = await apiFetch("/api/salary/config", token, {
        method: "PUT",
        body: JSON.stringify(s),
      });
      setSettings(normalizeSettings(savedConfig, s));
      showBanner("success", t.settingsSaved, 4000);
      return true;
    } catch (err) {
      console.error("Failed to save salary config:", err);
      showBanner("error", errorText(err, t.settingsSaveFailed, t));
      return false;
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const result = await apiFetch("/api/salary/save-monthly", token, {
        method: "POST",
        body: JSON.stringify({
          nepaliYear: Number(selectedYear),
          nepaliMonth: MONTHS.indexOf(selectedMonth) + 1,
          records: computed.map(({ user, row }) => ({
            employeeId: user._id,
            baseSalary: row.baseSalary,
            bonus: row.bonus,
            overtimeHours: row.overtimeHours,
          })),
        }),
      });
      const records = result?.records || [];
      setSavedRows(
        Object.fromEntries(records.map((record) => [String(record.employee), true])),
      );
      // show exactly what the server stored
      setUserOverrides((prev) => {
        const next = { ...prev };
        records.forEach((record) => {
          next[record.employee] = {
            ...next[record.employee],
            salary: record.baseSalary,
            bonus: record.bonus,
            overtimeHours: record.overtimeHours,
          };
        });
        return next;
      });
      setDirty(false);
      showBanner("success", t.saved(selectedMonth, selectedYear), 5000);
    } catch (error) {
      console.error("Failed to save salaries:", error);
      showBanner("error", errorText(error, t.saveFailed, t));
    } finally {
      setSaving(false);
    }
  };

  const handleViewReceipt = async (user) => {
    try {
      const monthIndex = MONTHS.indexOf(selectedMonth) + 1;
      const receipt = await apiFetch(
        `/api/salary/receipt/${user._id}?nepaliYear=${selectedYear}&nepaliMonth=${monthIndex}`,
        token,
      );
      const stored = storeSheetData({
        mode: "receipt",
        month: selectedMonth,
        year: selectedYear,
        day: Number(selectedDay),
        settings,
        nepaliMonth: monthIndex,
        rows: [
          {
            ...receipt,
            id: receipt.employee,
            name: receipt.name,
            role: receipt.role,
            salary: receipt.baseSalary,
            overtime: receipt.overtimePay,
          },
        ],
      });
      if (stored) router.push("/admin/salary/sheet");
    } catch (error) {
      console.error("Could not load receipt:", error);
      showBanner(
        "error",
        error?.status === 404
          ? t.receiptNeedsSave
          : errorText(error, t.receiptFailed, t),
      );
    }
  };

  const tableHeaders = [
    t.colNum,
    t.colName,
    t.colRole,
    t.colBaseSalary,
    t.colSSF,
    t.colContribution,
    t.colSSFOffice,
    t.colBonus,
    t.colOvertimeHrs,
    t.colOvertimePay,
    t.colTotal,
    t.colAction,
  ];

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 px-6 py-4 flex items-center gap-2 text-sm text-gray-400 bg-gray-50">
        <span>{t.breadcrumbAdmin}</span>
        <span>/</span>
        <span className="text-gray-700 font-medium">{t.breadcrumbSalary}</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {t.pageTitle}
            </h1>
            <p className="text-gray-500 text-sm mt-1">{t.pageDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {dirty && (
              <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium">
                {t.unsaved}
              </span>
            )}
            <button
              onClick={() => setSalaryModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-medium text-gray-600 hover:text-gray-900 hover:border-gray-400 transition-all shadow-sm"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {t.salarySettings}
            </button>
            <button
              onClick={handleSaveAll}
              disabled={saving || loading || users.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold transition-all shadow-md shadow-emerald-200"
            >
              {saving ? t.saving : t.save}
            </button>
            <button
              onClick={handleViewSheet}
              disabled={loading || users.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold transition-all shadow-md shadow-blue-200"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              {t.viewSheet}
            </button>
          </div>
        </div>

        {/* Messages */}
        {banner && (
          <div
            role={banner.type === "error" ? "alert" : "status"}
            className={`mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${BANNER_STYLES[banner.type]}`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss"
              className="text-xs font-semibold opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* Month / Year Selector */}
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-6">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-4">
            {t.payPeriod}
          </p>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">
                {t.monthLabel}
              </label>
              <select
                value={selectedMonth}
                onChange={changePeriod(setSelectedMonth)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all min-w-[160px] cursor-pointer shadow-sm"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">
                {t.yearLabel}
              </label>
              <select
                value={selectedYear}
                onChange={changePeriod(setSelectedYear)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all min-w-[120px] cursor-pointer shadow-sm"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500 font-medium">
                {t.dayLabel}
              </label>
              <select
                value={selectedDay}
                onChange={changeDay}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all min-w-[100px] cursor-pointer shadow-sm"
              >
                {Array.from(
                  { length: daysIn(selectedYear, selectedMonth) },
                  (_, i) => String(i + 1),
                ).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {loading && (
              <div className="flex items-center gap-2 pb-0.5">
                <div className="w-3 h-3 rounded-full border-2 border-violet-300 border-t-violet-600 animate-spin" />
                <span className="text-xs text-violet-500">{t.loadingData}</span>
              </div>
            )}

            <div className="flex items-end gap-2 pb-0.5">
              {settings.bonusEnabled && (
                <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                  {t.bonus}: NPR {fmt(settings.bonusAmount)}
                </span>
              )}
              {settings.overtimeEnabled && (
                <span className="px-3 py-1.5 rounded-lg bg-violet-50 border border-violet-200 text-violet-700 text-xs font-medium">
                  OT: NPR {settings.overtimeRate}/{t.hr}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: t.totalStaff,
              value: users.length,
              suffix: t.employees,
              color: "text-gray-900",
              bg: "bg-gray-50",
              border: "border-gray-200",
            },
            {
              label: t.totalPayroll,
              value: `NPR ${fmt(grandTotal)}`,
              suffix: t.forMonth(selectedMonth),
              color: "text-blue-600",
              bg: "bg-blue-50",
              border: "border-blue-100",
            },
            {
              label: t.bonusPool,
              value: settings.bonusEnabled ? `NPR ${fmt(totalBonus)}` : t.disabled,
              suffix: "",
              color: "text-emerald-600",
              bg: "bg-emerald-50",
              border: "border-emerald-100",
            },
            {
              label: t.totalOvertime,
              value: settings.overtimeEnabled
                ? `NPR ${fmt(totalOvertimePay)}`
                : t.disabled,
              suffix: "",
              color: "text-violet-600",
              bg: "bg-violet-50",
              border: "border-violet-100",
            },
          ].map((c) => (
            <div
              key={c.label}
              className={`${c.bg} border ${c.border} rounded-xl p-4`}
            >
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                {c.label}
              </p>
              <p className={`text-lg font-bold ${c.color}`}>{c.value}</p>
              {c.suffix && (
                <p className="text-xs text-gray-400 mt-0.5">{c.suffix}</p>
              )}
            </div>
          ))}
        </div>

        {/* Salary Table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-800">
              {t.tableTitle}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">{t.tableDesc}</p>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <p className="text-gray-400 text-sm">{t.loading}</p>
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-gray-400 text-sm">{t.noUsers}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {tableHeaders.map((h) => (
                      <th
                        key={h}
                        className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {computed.map(({ user, row }, idx) => {
                    const ov = userOverrides[user._id] || {};
                    return (
                      <tr
                        key={user._id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-5 py-4 text-gray-400 text-sm">
                          {idx + 1}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-violet-100 border border-gray-200 flex items-center justify-center text-xs font-bold text-blue-700">
                              {(user.fullName || "?")[0]?.toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-gray-800 whitespace-nowrap">
                              {user.fullName}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-600 border-gray-200"}`}
                          >
                            {capitalize(user.role)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-gray-400">NPR</span>
                            <input
                              type="number"
                              min="0"
                              aria-label={`${t.colBaseSalary} - ${user.fullName}`}
                              value={ov.salary ?? user.baseSalary ?? 0}
                              onChange={(e) =>
                                handleOverride(
                                  user._id,
                                  "salary",
                                  e.target.value,
                                )
                              }
                              className="w-28 bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-gray-800 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                            />
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-700 whitespace-nowrap">
                          NPR {fmt(row.socialSecurityFund)}
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-700 whitespace-nowrap">
                          NPR {fmt(row.staffContribution)}
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-900 font-medium whitespace-nowrap">
                          NPR {fmt(row.ssfOffice)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs text-gray-400">NPR</span>
                            <input
                              type="number"
                              min="0"
                              aria-label={`${t.colBonus} - ${user.fullName}`}
                              value={
                                ov.bonus ??
                                (settings.bonusEnabled
                                  ? settings.bonusAmount
                                  : 0)
                              }
                              onChange={(e) =>
                                handleOverride(
                                  user._id,
                                  "bonus",
                                  e.target.value,
                                )
                              }
                              disabled={!settings.bonusEnabled}
                              className="w-28 bg-white border border-emerald-200 rounded-lg px-3 py-1.5 text-gray-800 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
                            />
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              aria-label={`${t.colOvertimeHrs} - ${user.fullName}`}
                              value={ov.overtimeHours ?? 0}
                              onChange={(e) =>
                                handleOverride(
                                  user._id,
                                  "overtimeHours",
                                  e.target.value,
                                )
                              }
                              className="w-20 bg-white border border-violet-200 rounded-lg px-3 py-1.5 text-gray-800 text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all"
                              min="0"
                              step="0.1"
                              disabled={!settings.overtimeEnabled}
                              style={{
                                borderColor: settings.overtimeEnabled
                                  ? undefined
                                  : "#e5e7eb",
                                color: settings.overtimeEnabled
                                  ? undefined
                                  : "#6b7280",
                              }}
                            />
                            <span className="text-xs text-gray-400">{t.hrs}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-violet-600 font-medium whitespace-nowrap">
                          {settings.overtimeEnabled && row.overtime > 0 ? (
                            `NPR ${fmt(row.overtime)}`
                          ) : Number(ov.overtimeHours) > 0 &&
                            !settings.overtimeEnabled ? (
                            <span className="text-xs text-amber-500">
                              {t.enableOt}
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-blue-600 font-bold whitespace-nowrap">
                          NPR {fmt(row.total)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            {savedRows[user._id] && (
                              <button
                                onClick={() => handleViewReceipt(user)}
                                className="px-3 py-1.5 rounded-lg border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-50"
                              >
                                {t.receipt}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-200 bg-gray-50">
                    <td
                      colSpan={10}
                      className="px-5 py-4 text-sm font-semibold text-gray-500 text-right"
                    >
                      {t.grandTotal}
                    </td>
                    <td className="px-5 py-4 text-base font-bold text-blue-700 whitespace-nowrap">
                      NPR {fmt(grandTotal)}
                    </td>
                    <td className="px-5 py-4" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Re-mounted on every open/close so it always starts from the latest saved settings */}
      <SalarySettingModal
        key={salaryModal ? "open" : "closed"}
        isOpen={salaryModal}
        onClose={() => setSalaryModal(false)}
        onSave={handleSaveSettings}
        existingSettings={settings}
      />
    </div>
  );
}
// "use client";
// import { useState } from "react";

// const toField = (value) => {
//   const n = Number(value) || 0;
//   return n ? String(n) : "";
// };

// export default function SalarySettingModal({
//   isOpen,
//   onClose,
//   onSave,
//   existingSettings,
// }) {
//   // Amount fields are kept as text while typing so they can be cleared / edited freely.
//   const [settings, setSettings] = useState(() => ({
//     bonusEnabled: Boolean(existingSettings?.bonusEnabled),
//     bonusAmount: toField(existingSettings?.bonusAmount),
//     overtimeEnabled: Boolean(existingSettings?.overtimeEnabled),
//     overtimeRate: toField(existingSettings?.overtimeRate),
//   }));
//   const [saving, setSaving] = useState(false);

//   if (!isOpen) return null;

//   // Negative values are not allowed.
//   const cleanNumber = (raw) => (raw !== "" && Number(raw) < 0 ? "0" : raw);

//   const handleSave = async () => {
//     if (saving) return;
//     setSaving(true);
//     try {
//       // The parent can return false to keep the modal open (e.g. when the server rejects the save).
//       const result = await onSave({
//         bonusEnabled: settings.bonusEnabled,
//         bonusAmount: Math.max(0, Number(settings.bonusAmount) || 0),
//         overtimeEnabled: settings.overtimeEnabled,
//         overtimeRate: Math.max(0, Number(settings.overtimeRate) || 0),
//       });
//       if (result !== false) onClose();
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
//       role="dialog"
//       aria-modal="true"
//       aria-label="Salary Settings"
//     >
//       <div className="bg-[#0f1623] border border-[#1e2d45] rounded-2xl w-full max-w-md mx-4 shadow-2xl shadow-cyan-900/20">
//         {/* Header */}
//         <div className="flex items-center justify-between p-6 border-b border-[#1e2d45]">
//           <div className="flex items-center gap-3">
//             <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
//               <svg
//                 className="w-4 h-4 text-cyan-400"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 stroke="currentColor"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
//                 />
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//                 />
//               </svg>
//             </div>
//             <h2 className="text-white font-semibold text-lg tracking-tight">
//               Salary Settings
//             </h2>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close"
//             className="text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5"
//           >
//             <svg
//               className="w-5 h-5"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M6 18L18 6M6 6l12 12"
//               />
//             </svg>
//           </button>
//         </div>

//         {/* Body */}
//         <div className="p-6 space-y-6">
//           {/* Bonus Setting */}
//           <div className="bg-[#1a2535] rounded-xl p-4 border border-[#2a3a55]">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <p className="text-white font-medium text-sm">Staff Bonus</p>
//                 <p className="text-gray-500 text-xs mt-0.5">
//                   Enable monthly bonus for staff
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 role="switch"
//                 aria-checked={settings.bonusEnabled}
//                 aria-label="Toggle staff bonus"
//                 onClick={() =>
//                   setSettings({
//                     ...settings,
//                     bonusEnabled: !settings.bonusEnabled,
//                   })
//                 }
//                 className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${settings.bonusEnabled ? "bg-cyan-500" : "bg-[#2a3a55]"}`}
//               >
//                 <span
//                   className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${settings.bonusEnabled ? "translate-x-5" : "translate-x-0"}`}
//                 />
//               </button>
//             </div>
//             {settings.bonusEnabled && (
//               <div>
//                 <label className="block text-xs text-gray-400 mb-1">
//                   Bonus Amount (NPR)
//                 </label>
//                 <input
//                   type="number"
//                   min="0"
//                   value={settings.bonusAmount}
//                   onChange={(e) =>
//                     setSettings({
//                       ...settings,
//                       bonusAmount: cleanNumber(e.target.value),
//                     })
//                   }
//                   className="w-full bg-[#0f1623] border border-[#2a3a55] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
//                   placeholder="e.g. 5000"
//                 />
//               </div>
//             )}
//           </div>

//           {/* Overtime Setting */}
//           <div className="bg-[#1a2535] rounded-xl p-4 border border-[#2a3a55]">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <p className="text-white font-medium text-sm">Overtime Pay</p>
//                 <p className="text-gray-500 text-xs mt-0.5">
//                   Enable overtime calculation
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 role="switch"
//                 aria-checked={settings.overtimeEnabled}
//                 aria-label="Toggle overtime pay"
//                 onClick={() =>
//                   setSettings({
//                     ...settings,
//                     overtimeEnabled: !settings.overtimeEnabled,
//                   })
//                 }
//                 className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${settings.overtimeEnabled ? "bg-violet-500" : "bg-[#2a3a55]"}`}
//               >
//                 <span
//                   className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${settings.overtimeEnabled ? "translate-x-5" : "translate-x-0"}`}
//                 />
//               </button>
//             </div>
//             {settings.overtimeEnabled && (
//               <div>
//                 <label className="block text-xs text-gray-400 mb-1">
//                   Rate per Hour (NPR)
//                 </label>
//                 <input
//                   type="number"
//                   min="0"
//                   value={settings.overtimeRate}
//                   onChange={(e) =>
//                     setSettings({
//                       ...settings,
//                       overtimeRate: cleanNumber(e.target.value),
//                     })
//                   }
//                   className="w-full bg-[#0f1623] border border-[#2a3a55] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
//                   placeholder="e.g. 150"
//                 />
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="flex gap-3 p-6 pt-0">
//           <button
//             type="button"
//             onClick={onClose}
//             disabled={saving}
//             className="flex-1 px-4 py-2.5 rounded-xl border border-[#2a3a55] text-gray-400 hover:text-white hover:border-gray-500 transition-all text-sm font-medium disabled:opacity-50"
//           >
//             Cancel
//           </button>
//           <button
//             type="button"
//             onClick={handleSave}
//             disabled={saving}
//             className="flex-1 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-sm transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-60"
//           >
//             {saving ? "Saving…" : "Save Settings"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }