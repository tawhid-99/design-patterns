"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

type NotificationType = "email" | "sms" | "push";
type LogLevel = "ALL" | "DEBUG" | "INFO" | "WARN" | "ERROR";

interface LogEntry {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  raw: string;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  pushToken?: string;
  age?: number;
  metadata?: Record<string, unknown>;
}

export default function Home() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"builder" | "factory" | "singleton" | "structural" | "behavioral" | "guide">("builder");

  // Global Mock API authentication switch
  const [authState, setAuthState] = useState<"valid" | "invalid" | "none">("valid");
  
  const getAuthHeaders = () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (authState === "valid") {
      headers["Authorization"] = "Bearer sandbox-secure-auth-token";
    } else if (authState === "invalid") {
      headers["Authorization"] = "Bearer invalid-token-12345";
    }
    return headers;
  };

  // Log level filtering & state
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logLevelFilter, setLogLevelFilter] = useState<LogLevel>("ALL");
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [customLogMessage, setCustomLogMessage] = useState("");
  const [customLogLevel, setCustomLogLevel] = useState<"DEBUG" | "INFO" | "WARN" | "ERROR">("INFO");
  const [logsLoading, setLogsLoading] = useState(false);
  const [terminalError, setTerminalError] = useState("");

  // Observer Subscriptions State
  const [activeObservers, setActiveObservers] = useState<string[]>(["email", "security", "analytics"]);

  // User Builder state
  const [firstName, setFirstName] = useState("Jane");
  const [lastName, setLastName] = useState("Doe");
  const [email, setEmail] = useState("jane.doe@example.com");
  const [phone, setPhone] = useState("+15550199");
  const [pushToken, setPushToken] = useState("token_a1b2c3d4");
  const [age, setAge] = useState<number | "">(26);
  const [metadataFields, setMetadataFields] = useState<{ key: string; value: string }[]>([
    { key: "role", value: "developer" },
    { key: "status", value: "active" },
  ]);
  const [builtUsers, setBuiltUsers] = useState<User[]>([]);
  const [builderError, setBuilderError] = useState("");
  const [builderSuccessMessage, setBuilderSuccessMessage] = useState("");

  // Notification Factory state
  const [notificationChannel, setNotificationChannel] = useState<NotificationType>("email");
  const [notificationMessage, setNotificationMessage] = useState("Welcome to the design pattern sandbox!");
  const [smsThread, setSmsThread] = useState<{ sender: "user" | "server"; text: string; time: string }[]>([
    { sender: "server", text: "SMS Gateway online.", time: "12:00 PM" },
  ]);
  const [emailThread, setEmailThread] = useState<{ subject: string; body: string; time: string }[]>([
    { subject: "System Diagnostic", body: "Mail dispatcher ready.", time: "12:00 PM" },
  ]);
  const [pushNotifications, setPushNotifications] = useState<{ title: string; body: string; time: string }[]>([]);
  const [notifSuccessMessage, setNotifSuccessMessage] = useState("");
  const [dispatchingNotif, setDispatchingNotif] = useState(false);

  // Structural pattern (Adapter & Decorator) state
  const [selectedLegacyId, setSelectedLegacyId] = useState("ext-101");
  const [legacyUsers] = useState([
    {
      id: "ext-101",
      name: "John Smith",
      raw: {
        uid: "ext-101",
        given_name: "John",
        family_name: "Smith",
        contact_details: { email_addr: "john.smith@legacy-db.org", tel_num: "+18005550199" },
        years_old: 42
      }
    },
    {
      id: "ext-102",
      name: "Maria Garcia",
      raw: {
        uid: "ext-102",
        given_name: "Maria",
        family_name: "Garcia",
        contact_details: { email_addr: "m.garcia@legacy-enterprise.com" },
        years_old: 29
      }
    },
    {
      id: "ext-103",
      name: "Tariq Al-Mansoor",
      raw: {
        uid: "ext-103",
        given_name: "Tariq",
        family_name: "Al-Mansoor",
        contact_details: { tel_num: "+97140012345" },
        years_old: 35
      }
    }
  ]);
  
  const [importedUser, setImportedUser] = useState<User | null>(null);
  const [importLoading, setImportLoading] = useState(false);
  const [adapterFeedback, setAdapterFeedback] = useState("");
  const [decoratorFeedback, setDecoratorFeedback] = useState("");
  const [decoratorStatus, setDecoratorStatus] = useState<"idle" | "evaluating" | "allowed" | "blocked">("idle");
  const [adapterPipelineStep, setAdapterPipelineStep] = useState<"idle" | "fetching" | "adapting" | "success" | "error">("idle");

  // Behavioral patterns (Strategy & Observer) state
  const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "paypal" | "crypto">("credit_card");
  const [paymentAmount, setPaymentAmount] = useState(49.99);
  const [ccNumber, setCcNumber] = useState("4111 2222 3333 4444");
  const [ccHolder, setCcHolder] = useState("Jane Doe");
  const [ccCvv, setCcCvv] = useState("123");
  const [ppEmail, setPpEmail] = useState("jane.doe@paypal-sandbox.com");
  const [ppPassword, setPpPassword] = useState("securepass123");
  const [cryptoAddress, setCryptoAddress] = useState("0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
  const [cryptoNetwork, setCryptoNetwork] = useState("Ethereum ERC20");
  const [payLoading, setPayLoading] = useState(false);
  const [paySuccessMessage, setPaySuccessMessage] = useState("");
  const [payErrorMessage, setPayErrorMessage] = useState("");
  const [payDecoratorStatus, setPayDecoratorStatus] = useState<"idle" | "evaluating" | "allowed" | "blocked">("idle");
  const [payPipelineStep, setPayPipelineStep] = useState<"idle" | "strategy" | "notifying" | "success" | "error">("idle");

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Fetch logs from server
  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await fetch("/api/logs");
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  // Poll for logs or load initially
  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom of terminal logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Clear logs file (Enforces Auth Decorator verification)
  const handleClearLogs = async () => {
    setTerminalError("");
    try {
      const res = await fetch("/api/logs", {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        setLogs([]);
        await fetchLogs();
      } else {
        setTerminalError(`HTTP 401 Unauthorized: ${data.error || "Access Denied by Route Decorator"}`);
        await fetchLogs();
      }
    } catch (err) {
      console.error("Error clearing logs:", err);
    }
  };

  // Submit a manual log message
  const handleEmitManualLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLogMessage.trim()) return;

    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: customLogLevel, message: customLogMessage }),
      });
      if (res.ok) {
        setCustomLogMessage("");
        await fetchLogs();
      }
    } catch (err) {
      console.error("Error writing manual log:", err);
    }
  };

  // Build the User object (Wires dynamic active observers list)
  const handleBuildUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuilderError("");
    setBuilderSuccessMessage("");

    if (!firstName.trim() || !lastName.trim()) {
      setBuilderError("First name and Last name are required fields.");
      return;
    }

    const metadataObj: Record<string, unknown> = {};
    metadataFields.forEach((field) => {
      if (field.key.trim()) {
        metadataObj[field.key.trim()] = field.value;
      }
    });

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email: email || undefined,
          phone: phone || undefined,
          pushToken: pushToken || undefined,
          age: age === "" ? undefined : age,
          metadata: Object.keys(metadataObj).length > 0 ? metadataObj : undefined,
          activeObservers
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setBuilderError(data.error || "Failed to construct user object.");
      } else {
        setBuiltUsers((prev) => [data.user, ...prev]);
        setBuilderSuccessMessage(`User successfully instantiated with ID: ${data.user.id}`);
        await fetchLogs();
      }
    } catch (err) {
      setBuilderError("Network error occurred while contacting the server builder.");
    }
  };

  // Dispatch notification via Factory
  const handleDispatchNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationMessage.trim()) return;

    setDispatchingNotif(true);
    setNotifSuccessMessage("");

    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: notificationChannel,
          message: notificationMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        
        if (notificationChannel === "sms") {
          setSmsThread((prev) => [...prev, { sender: "server", text: notificationMessage, time: timeStr }]);
        } else if (notificationChannel === "email") {
          setEmailThread((prev) => [{ subject: "Notification Alert", body: notificationMessage, time: timeStr }, ...prev]);
        } else if (notificationChannel === "push") {
          setPushNotifications((prev) => [{ title: "App Notification", body: notificationMessage, time: timeStr }, ...prev]);
        }

        setNotifSuccessMessage(`Dispatched via Factory: Server-side ${notificationChannel.toUpperCase()} Notification created!`);
        setNotificationMessage("");
        await fetchLogs();
      } else {
        console.error("Factory notification dispatch error:", data.error);
      }
    } catch (err) {
      console.error("Network error during notification dispatch:", err);
    } finally {
      setDispatchingNotif(false);
    }
  };

  // Import Legacy User via Adapter Pattern (Wires dynamic active observers list)
  const handleImportLegacyUser = async () => {
    setImportLoading(true);
    setAdapterFeedback("");
    setDecoratorFeedback("");
    setImportedUser(null);
    
    setDecoratorStatus("evaluating");
    setAdapterPipelineStep("idle");
    
    await new Promise((resolve) => setTimeout(resolve, 850));
    
    if (authState !== "valid") {
      setDecoratorStatus("blocked");
      setDecoratorFeedback("Unauthorized: API Access Blocked by server-side @withAuth Decorator wrapper.");
      setAdapterPipelineStep("error");
      setImportLoading(false);
      await fetchLogs();
      return;
    }
    
    setDecoratorStatus("allowed");
    setDecoratorFeedback("Authorized: Access Granted by @withAuth Decorator. Directing request to Controller.");
    
    setAdapterPipelineStep("fetching");
    await new Promise((resolve) => setTimeout(resolve, 600));
    
    setAdapterPipelineStep("adapting");
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    try {
      const res = await fetch("/api/users/import", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ id: selectedLegacyId, activeObservers }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setImportedUser(data.user);
        setBuiltUsers((prev) => [data.user, ...prev]);
        setAdapterPipelineStep("success");
        setAdapterFeedback(`Successfully adapted external schema to standard model! User imported with ID: ${data.user.id}`);
      } else {
        setAdapterPipelineStep("error");
        setAdapterFeedback(`Import failed: ${data.error}`);
      }
    } catch (err) {
      setAdapterPipelineStep("error");
      setAdapterFeedback("Import failed due to a network connection error.");
    } finally {
      setImportLoading(false);
      await fetchLogs();
    }
  };

  // Process Payment via Strategy & Observer patterns
  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayLoading(true);
    setPaySuccessMessage("");
    setPayErrorMessage("");
    
    // Step 1: Enforce decorator evaluation
    setPayDecoratorStatus("evaluating");
    setPayPipelineStep("idle");
    
    await new Promise((resolve) => setTimeout(resolve, 850));
    
    if (authState !== "valid") {
      setPayDecoratorStatus("blocked");
      setPayErrorMessage("Access Blocked: Enforcing Bearer authorization security failed.");
      setPayPipelineStep("error");
      setPayLoading(false);
      await fetchLogs();
      return;
    }
    
    setPayDecoratorStatus("allowed");
    setPayPipelineStep("strategy");
    
    // Configure details payload based on chosen Strategy
    const details: Record<string, string> = {};
    if (paymentMethod === "credit_card") {
      details.cardNumber = ccNumber;
      details.holderName = ccHolder;
      details.cvv = ccCvv;
    } else if (paymentMethod === "paypal") {
      details.email = ppEmail;
      details.password = ppPassword;
    } else if (paymentMethod === "crypto") {
      details.walletAddress = cryptoAddress;
      details.network = cryptoNetwork;
    }

    await new Promise((resolve) => setTimeout(resolve, 600));
    setPayPipelineStep("notifying");
    await new Promise((resolve) => setTimeout(resolve, 700));

    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          amount: paymentAmount,
          method: paymentMethod,
          details,
          activeObservers,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPayPipelineStep("success");
        setPaySuccessMessage(`Payment approved! Transaction ID: ${data.transactionId}. ${data.details}`);
      } else {
        setPayPipelineStep("error");
        setPayErrorMessage(`Payment rejected: ${data.error || "Internal Error"}`);
      }
    } catch (err) {
      setPayPipelineStep("error");
      setPayErrorMessage("Network error occurred during payment execution.");
    } finally {
      setPayLoading(false);
      await fetchLogs();
    }
  };

  // Toggle dynamic observer selection list
  const handleToggleObserver = (key: string) => {
    if (activeObservers.includes(key)) {
      setActiveObservers(activeObservers.filter((o) => o !== key));
    } else {
      setActiveObservers([...activeObservers, key]);
    }
  };

  // Add/Remove metadata fields for builder
  const addMetadataField = () => {
    setMetadataFields([...metadataFields, { key: "", value: "" }]);
  };

  const removeMetadataField = (index: number) => {
    setMetadataFields(metadataFields.filter((_, idx) => idx !== index));
  };

  const updateMetadataField = (index: number, field: "key" | "value", val: string) => {
    const nextFields = [...metadataFields];
    nextFields[index][field] = val;
    setMetadataFields(nextFields);
  };

  // Generate builder code string dynamically
  const generateBuilderCode = () => {
    let code = `const user = new UserBuilder("${firstName}", "${lastName}")`;
    if (email) code += `\n  .withEmail("${email}")`;
    if (phone) code += `\n  .withPhone("${phone}")`;
    if (pushToken) code += `\n  .withPushToken("${pushToken}")`;
    if (age !== "") code += `\n  .withAge(${age})`;
    
    const validMeta = metadataFields.filter((f) => f.key.trim() !== "");
    if (validMeta.length > 0) {
      const metaObj = validMeta.reduce((acc, curr) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {} as Record<string, string>);
      code += `\n  .withMetadata(${JSON.stringify(metaObj)})`;
    }
    
    code += `\n  .build();`;
    return code;
  };

  // Generate payment strategy code string dynamically
  const generatePaymentCode = () => {
    let code = `const processor = new PaymentProcessor();\n\n`;
    if (paymentMethod === "credit_card") {
      code += `const ccStrategy = new CreditCardStrategy(\n  "${ccNumber}",\n  "${ccHolder}",\n  "***"\n);\nprocessor.setStrategy(ccStrategy);`;
    } else if (paymentMethod === "paypal") {
      code += `const ppStrategy = new PayPalStrategy("${ppEmail}");\nprocessor.setStrategy(ppStrategy);`;
    } else if (paymentMethod === "crypto") {
      code += `const cryptoStrategy = new CryptoStrategy(\n  "${cryptoAddress.substring(0, 10)}...",\n  "${cryptoNetwork}"\n);\nprocessor.setStrategy(cryptoStrategy);`;
    }
    code += `\n\nconst receipt = await processor.processPayment(${paymentAmount});`;
    return code;
  };

  // Filter and search server logs
  const filteredLogs = logs.filter((log) => {
    const matchesLevel = logLevelFilter === "ALL" || log.level === logLevelFilter;
    const matchesSearch =
      log.message.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
      log.level.toLowerCase().includes(logSearchQuery.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const activeLegacyUserRaw = legacyUsers.find(u => u.id === selectedLegacyId)?.raw;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Indigo Glow Backdrop */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="relative border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
              DP
            </div>
            <span className="font-semibold tracking-tight text-lg bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              Patterns Sandbox
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Global API Authorization Header Switcher */}
            <div className="hidden sm:flex items-center gap-2.5 bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-xl text-xs">
              <span className="text-zinc-500 font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1">
                <svg className="w-3 h-3 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                API Auth Header:
              </span>
              <select
                value={authState}
                onChange={(e) => setAuthState(e.target.value as any)}
                className="bg-transparent text-indigo-400 font-semibold focus:outline-none cursor-pointer pr-1"
                title="Configure Mock authorization token sent in client request headers"
              >
                <option value="valid" className="bg-zinc-950 text-emerald-400">Authorized (Bearer Valid)</option>
                <option value="invalid" className="bg-zinc-950 text-rose-400">Unauthorized (Bearer Invalid)</option>
                <option value="none" className="bg-zinc-950 text-zinc-500">Unauthenticated (None)</option>
              </select>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Server
            </span>
            <Image
              className="dark:invert opacity-80"
              src="/next.svg"
              alt="Next.js logo"
              width={65}
              height={14}
              priority
            />
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-3 mb-3">
              Creational Patterns
            </h3>
            <nav className="flex flex-col gap-1.5">
              <button
                onClick={() => setActiveTab("builder")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === "builder"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span>Fluent Builder</span>
              </button>

              <button
                onClick={() => setActiveTab("factory")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === "factory"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                <span>Notification Factory</span>
              </button>

              <button
                onClick={() => setActiveTab("singleton")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === "singleton"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Singleton Logger</span>
                <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 shadow-md shadow-emerald-400/50" />
              </button>
            </nav>

            <div className="h-px bg-zinc-850 my-4" />
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-3 mb-3">
              Structural Patterns
            </h3>
            <nav className="flex flex-col gap-1.5">
              <button
                onClick={() => setActiveTab("structural")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === "structural"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                <span>Adapter & Decorator</span>
              </button>
            </nav>

            <div className="h-px bg-zinc-850 my-4" />
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-3 mb-3">
              Behavioral Patterns
            </h3>
            <nav className="flex flex-col gap-1.5">
              <button
                onClick={() => setActiveTab("behavioral")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === "behavioral"
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Strategy & Observer</span>
              </button>
            </nav>

            <div className="h-px bg-zinc-850 my-4" />

            <button
              onClick={() => setActiveTab("guide")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                activeTab === "guide"
                  ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                  : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>Architectural Guide</span>
            </button>
          </div>

          {/* Quick Server Log Stats */}
          <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-4 text-xs text-zinc-500 flex flex-col gap-2">
            <span className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px]">
              Server Diagnostics
            </span>
            <div className="flex justify-between items-center mt-1">
              <span>Logger Instance ID:</span>
              <span className="font-mono text-zinc-300">0xAA42FD19</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Logs Recorded:</span>
              <span className="font-mono text-indigo-400 font-bold">{logs.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Log Path:</span>
              <span className="font-mono text-zinc-400 truncate max-w-[130px] hover:text-indigo-300" title="logs/app.log">
                logs/app.log
              </span>
            </div>
          </div>
        </aside>

        {/* Dynamic Display Panel */}
        <section className="lg:col-span-9 flex flex-col gap-6">

          {/* TAB 1: FLUENT USER BUILDER */}
          {activeTab === "builder" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
              
              {/* Form Input Section */}
              <div className="xl:col-span-7 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-6">
                <div>
                  <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                    Fluent Builder Playground
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Assemble a robust <code className="text-indigo-400">User</code> object step-by-step. Toggle optional properties and watch the code update dynamically.
                  </p>
                </div>

                <form onSubmit={handleBuildUser} className="flex flex-col gap-4">
                  {/* Identity Row (Required fields) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                        First Name <span className="text-indigo-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Jane"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                        Last Name <span className="text-indigo-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Doe"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                        required
                      />
                    </div>
                  </div>

                  {/* Optional Fields (Email & Phone) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-550 uppercase tracking-wider flex justify-between">
                        <span>Email</span>
                        <span className="text-[10px] text-zinc-650 lowercase font-normal italic">optional</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane.doe@example.com"
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-550 uppercase tracking-wider flex justify-between">
                        <span>Phone</span>
                        <span className="text-[10px] text-zinc-655 lowercase font-normal italic">optional</span>
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+15550199"
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  {/* Push Token & Age */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-550 uppercase tracking-wider flex justify-between">
                        <span>Push Notification Token</span>
                        <span className="text-[10px] text-zinc-650 lowercase font-normal italic">optional</span>
                      </label>
                      <input
                        type="text"
                        value={pushToken}
                        onChange={(e) => setPushToken(e.target.value)}
                        placeholder="token_a1b2c3d4"
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-zinc-550 uppercase tracking-wider flex justify-between">
                        <span>Age</span>
                        <span className="text-[10px] text-zinc-650 lowercase font-normal italic">optional</span>
                      </label>
                      <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                        placeholder="26"
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-indigo-500 transition"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Metadata Fields */}
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                        <span>Custom Metadata Payload</span>
                        <span className="text-[10px] text-zinc-650 lowercase font-normal italic">key-value map</span>
                      </label>
                      <button
                        type="button"
                        onClick={addMetadataField}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 transition"
                      >
                        + Add Property
                      </button>
                    </div>

                    <div className="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
                      {metadataFields.map((field, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="key"
                            value={field.key}
                            onChange={(e) => updateMetadataField(idx, "key", e.target.value)}
                            className="w-1/3 bg-zinc-950 border border-zinc-855 rounded-lg px-2.5 py-1.5 text-xs font-mono text-indigo-300 placeholder-zinc-755 focus:outline-none focus:border-indigo-500"
                          />
                          <input
                            type="text"
                            placeholder="value"
                            value={field.value}
                            onChange={(e) => updateMetadataField(idx, "value", e.target.value)}
                            className="flex-1 bg-zinc-950 border border-zinc-855 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 placeholder-zinc-755 focus:outline-none focus:border-indigo-500"
                          />
                          <button
                            type="button"
                            onClick={() => removeMetadataField(idx)}
                            className="text-zinc-600 hover:text-rose-400 p-1 transition"
                            title="Delete field"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Messages */}
                  {builderError && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 leading-relaxed animate-shake">
                      <strong>Construction Error:</strong> {builderError}
                    </div>
                  )}

                  {builderSuccessMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 leading-relaxed">
                      <strong>Builder Complete:</strong> {builderSuccessMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-300 transform active:scale-[0.98] shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 mt-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Build User & Notify Subscribers
                  </button>
                </form>
              </div>

              {/* Live Preview Panel */}
              <div className="xl:col-span-5 flex flex-col gap-6">
                
                {/* Visual Identity Card */}
                <div className="bg-gradient-to-b from-indigo-950/40 to-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/20 to-purple-500/10 rounded-bl-[100px] blur-sm transition-all duration-500 group-hover:scale-125" />
                  
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20 self-start">
                    Active Instance Card
                  </span>

                  <div className="flex items-center gap-4 mt-2">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-lg text-white shadow-md shadow-indigo-500/20 border-2 border-indigo-400/20">
                      {firstName.substring(0, 1) || "U"}
                      {lastName.substring(0, 1) || "P"}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-white tracking-tight truncate max-w-[180px]">
                        {firstName || "Jane"} {lastName || "Doe"}
                      </h4>
                      <p className="text-xs text-zinc-500 font-mono mt-0.5 truncate max-w-[180px]">
                        {email || "no-email@configured"}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-zinc-850 my-1" />

                  {/* Card Details */}
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-zinc-650 font-semibold uppercase tracking-wider text-[9px]">Age</span>
                      <span className="text-zinc-300 font-medium">{age || "N/A"} years</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-zinc-655 font-semibold uppercase tracking-wider text-[9px]">Phone</span>
                      <span className="text-zinc-300 font-mono truncate">{phone || "N/A"}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 col-span-2">
                      <span className="text-zinc-650 font-semibold uppercase tracking-wider text-[9px]">Push Token</span>
                      <span className="text-zinc-300 font-mono truncate bg-zinc-950/60 p-1.5 rounded border border-zinc-855 text-[11px] block mt-0.5 select-all">
                        {pushToken || "N/A"}
                      </span>
                    </div>
                  </div>

                  {/* Metadata display */}
                  {metadataFields.filter(f => f.key.trim() !== "").length > 0 && (
                    <div className="mt-2">
                      <span className="text-zinc-650 font-semibold uppercase tracking-wider text-[9px] block mb-1">
                        Injected Metadata
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {metadataFields.map((f, i) => f.key.trim() && (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono">
                            {f.key}: {f.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Code Visualizer */}
                <div className="bg-zinc-955 border border-zinc-855 rounded-3xl p-5 shadow-xl flex-1 flex flex-col gap-3 font-mono text-xs">
                  <div className="flex justify-between items-center text-zinc-500 pb-2 border-b border-zinc-855">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      Fluent Builder Call Chain
                    </span>
                    <span className="text-[10px]">TypeScript</span>
                  </div>
                  <pre className="flex-1 overflow-x-auto text-indigo-300 leading-relaxed font-mono whitespace-pre select-all pt-2 max-h-[190px] xl:max-h-[220px]">
                    <code>{generateBuilderCode()}</code>
                  </pre>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: NOTIFICATION FACTORY */}
          {activeTab === "factory" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
              
              {/* Controls Column */}
              <div className="xl:col-span-5 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-6">
                <div>
                  <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                    Notification Factory
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Decouple creation from execution. Choose a notification type to dynamically spin up concrete subclass instances.
                  </p>
                </div>

                <form onSubmit={handleDispatchNotification} className="flex flex-col gap-4">
                  {/* Class Selection Segmented Control */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      Factory Target Subclass
                    </span>
                    <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-850">
                      {(["email", "sms", "push"] as NotificationType[]).map((channel) => (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => setNotificationChannel(channel)}
                          className={`py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                            notificationChannel === channel
                              ? "bg-indigo-500 text-white shadow shadow-indigo-500/20"
                              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
                          }`}
                        >
                          {channel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message Field */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      Notification Body
                    </label>
                    <textarea
                      rows={3}
                      value={notificationMessage}
                      onChange={(e) => setNotificationMessage(e.target.value)}
                      placeholder="Type a message to dispatch..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-indigo-500 transition resize-none"
                      maxLength={140}
                      required
                    />
                  </div>

                  {notifSuccessMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 leading-relaxed">
                      <strong>Factory Success:</strong> {notifSuccessMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={dispatchingNotif || !notificationMessage.trim()}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-300 transform active:scale-[0.98] shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                  >
                    {dispatchingNotif ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                    Instantiate & Dispatch
                  </button>
                </form>

                {/* Subclass Blueprint Diagnostic */}
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850 text-xs flex flex-col gap-2">
                  <span className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px]">
                    Factory Subclass Meta
                  </span>
                  <div className="flex justify-between font-mono">
                    <span className="text-zinc-500">Resolved Class:</span>
                    <span className="text-indigo-400 font-bold">
                      {notificationChannel === "email" && "EmailNotification"}
                      {notificationChannel === "sms" && "SmsNotification"}
                      {notificationChannel === "push" && "PushNotification"}
                    </span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-zinc-500">Implements:</span>
                    <span className="text-zinc-300">Notification</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-zinc-500">Auditing Logger:</span>
                    <span className="text-emerald-400">Yes (Audits to file/console)</span>
                  </div>
                </div>
              </div>

              {/* Smartphone Mockup Panel */}
              <div className="xl:col-span-7 flex items-center justify-center py-4 bg-zinc-950 border border-zinc-855 rounded-3xl relative overflow-hidden shadow-2xl min-h-[460px]">
                
                {/* Smartphone Shell */}
                <div className="w-[280px] h-[450px] bg-zinc-900 border-[6px] border-zinc-800 rounded-[38px] shadow-2xl relative flex flex-col overflow-hidden ring-4 ring-zinc-950">
                  {/* notch */}
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-32 h-4 bg-zinc-800 rounded-full flex items-center justify-center gap-1.5 z-20">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" />
                    <span className="w-10 h-1 bg-zinc-950 rounded-full" />
                  </div>

                  {/* Device Screens */}
                  <div className="flex-1 flex flex-col pt-8 bg-zinc-950 text-xs">
                    
                    {/* Screen 1: SMS MESSAGES */}
                    {notificationChannel === "sms" && (
                      <div className="flex-1 flex flex-col justify-between">
                        {/* Conversation Header */}
                        <div className="bg-zinc-900 border-b border-zinc-800 py-2 px-3 flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-[9px] border border-indigo-500/20">
                            S
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-300 text-[10px]">Server Gateway</p>
                            <p className="text-[8px] text-emerald-400">online</p>
                          </div>
                        </div>

                        {/* Message Feed */}
                        <div className="flex-1 p-3 flex flex-col gap-2 overflow-y-auto max-h-[300px]">
                          {smsThread.map((sms, i) => (
                            <div
                              key={i}
                              className={`flex flex-col gap-0.5 max-w-[80%] ${
                                sms.sender === "user" ? "self-end items-end" : "self-start items-start"
                              }`}
                            >
                              <div
                                className={`px-2.5 py-1.5 rounded-2xl text-[10px] leading-relaxed ${
                                  sms.sender === "user"
                                    ? "bg-indigo-600 text-white rounded-tr-none"
                                    : "bg-zinc-800 text-zinc-300 rounded-tl-none border border-zinc-750"
                                }`}
                              >
                                {sms.text}
                              </div>
                              <span className="text-[7px] text-zinc-650 px-1">{sms.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Screen 2: EMAIL CLIENT */}
                    {notificationChannel === "email" && (
                      <div className="flex-1 flex flex-col">
                        {/* Mailbox Header */}
                        <div className="bg-zinc-900 border-b border-zinc-800 py-2.5 px-3 flex items-center justify-between">
                          <span className="font-bold text-zinc-200 text-[10px]">Inbox</span>
                          <span className="text-[8px] text-zinc-550 font-mono">2 unread</span>
                        </div>

                        {/* Email list */}
                        <div className="flex-1 overflow-y-auto max-h-[340px] p-2 flex flex-col gap-1.5">
                          {emailThread.map((mail, i) => (
                            <div key={i} className="bg-zinc-900 border border-zinc-850 rounded-xl p-2.5 flex flex-col gap-1 hover:border-zinc-700 transition">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-zinc-200 text-[9px]">Server Dispatch</span>
                                <span className="text-[7px] text-zinc-550">{mail.time}</span>
                              </div>
                              <p className="font-semibold text-indigo-400 text-[9px] truncate">{mail.subject}</p>
                              <p className="text-zinc-400 text-[9px] line-clamp-2 leading-tight">{mail.body}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Screen 3: LOCKSCREEN FOR PUSH */}
                    {notificationChannel === "push" && (
                      <div className="flex-1 flex flex-col justify-between p-3 relative bg-gradient-to-b from-indigo-950/20 to-zinc-950">
                        <div className="flex flex-col items-center mt-6">
                          <span className="text-2xl font-light text-zinc-100">03:09</span>
                          <span className="text-[8px] text-zinc-550 uppercase tracking-widest mt-0.5">Monday, May 25</span>
                        </div>

                        <div className="flex-1 mt-6 flex flex-col gap-2 overflow-y-auto max-h-[220px]">
                          {pushNotifications.length === 0 ? (
                            <div className="text-center text-[9px] text-zinc-650 mt-10 italic">
                              No notifications yet. Send a push notification!
                            </div>
                          ) : (
                            pushNotifications.map((notif, i) => (
                              <div key={i} className="bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-2xl p-2.5 flex flex-col gap-1 shadow-lg animate-slideDown">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-3.5 h-3.5 rounded bg-indigo-500 flex items-center justify-center font-bold text-[7px] text-white">
                                    DP
                                  </div>
                                  <span className="font-semibold text-zinc-300 text-[9px]">{notif.title}</span>
                                  <span className="text-[7px] text-zinc-655 ml-auto">{notif.time}</span>
                                </div>
                                <p className="text-zinc-400 text-[9px] leading-tight pl-5">{notif.body}</p>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="flex justify-center mb-2">
                          <svg className="w-4 h-4 text-zinc-650" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                      </div>
                    )}

                  </div>
                </div>

                {/* Flow Background Grid */}
                <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 opacity-[0.02] pointer-events-none">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div key={i} className="border border-white" />
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: SINGLETON LOGGER TERMINAL */}
          {activeTab === "singleton" && (
            <div className="flex flex-col gap-6 animate-fadeIn">
              
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-4 flex gap-3.5 items-start">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-indigo-300">Singleton Pattern Verification</h4>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                    Because the server utilizes a **concurrency-safe Singleton Logger**, all operations (routing requests, user constructions, and notification dispatches) append their audit events to a *single shared file descriptor* (<code className="text-zinc-300">logs/app.log</code>). Watch them print live in the retro terminal.
                  </p>
                </div>
              </div>

              {/* Logs Simulator & Terminal Controls */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Simulator Form */}
                <div className="xl:col-span-4 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 pb-2 border-b border-zinc-850">
                    Emit Manual Audit Log
                  </h3>
                  <form onSubmit={handleEmitManualLog} className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-550 uppercase">Severity Level</label>
                      <select
                        value={customLogLevel}
                        onChange={(e) => setCustomLogLevel(e.target.value as any)}
                        className="bg-zinc-950 border border-zinc-850 rounded-lg p-2 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="DEBUG">DEBUG (Detailed tracing)</option>
                        <option value="INFO">INFO (Normal operation)</option>
                        <option value="WARN">WARN (Warning alert)</option>
                        <option value="ERROR">ERROR (Execution fail)</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-550 uppercase">Log Message</label>
                      <textarea
                        rows={2}
                        value={customLogMessage}
                        onChange={(e) => setCustomLogMessage(e.target.value)}
                        placeholder="e.g. Memory footprint audit initiated..."
                        className="bg-zinc-950 border border-zinc-855 rounded-lg p-2 text-xs text-zinc-200 placeholder-zinc-700 resize-none focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 font-semibold py-2 px-3 rounded-lg text-xs transition active:scale-[0.98] mt-1"
                    >
                      Emit Log & Flush
                    </button>
                  </form>

                  <div className="h-px bg-zinc-850 my-1" />

                  {/* Auth-protected control button */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      <span>Auth Admin Action</span>
                      <span className="text-amber-500">@withAuth</span>
                    </div>
                    <button
                      onClick={handleClearLogs}
                      className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-semibold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Clear Log File (Protected)
                    </button>
                  </div>
                </div>

                {/* Retro Terminal Component */}
                <div className="xl:col-span-8 bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden min-h-[380px]">
                  {/* Terminal Header */}
                  <div className="bg-zinc-900 border-b border-zinc-800 py-3 px-5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                      <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                      <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                      <span className="text-[10px] font-bold font-mono text-zinc-500 ml-2">
                        root@singleton-server: logs/app.log
                      </span>
                    </div>
                    
                    <button
                      onClick={fetchLogs}
                      disabled={logsLoading}
                      className="text-zinc-500 hover:text-indigo-400 transition"
                      title="Sync Terminal Logs"
                    >
                      <svg className={`w-3.5 h-3.5 ${logsLoading ? "animate-spin text-indigo-400" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 15H18" />
                      </svg>
                    </button>
                  </div>

                  {/* Terminal Filters Subbar */}
                  <div className="bg-zinc-900/40 border-b border-zinc-900 px-4 py-2 flex flex-wrap gap-3 items-center text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-zinc-650">Level:</span>
                      <select
                        value={logLevelFilter}
                        onChange={(e) => setLogLevelFilter(e.target.value as any)}
                        className="bg-zinc-950 text-zinc-400 text-[11px] rounded border border-zinc-800 py-0.5 px-2 focus:outline-none"
                      >
                        <option value="ALL">ALL LEVELS</option>
                        <option value="DEBUG">DEBUG</option>
                        <option value="INFO">INFO</option>
                        <option value="WARN">WARN</option>
                        <option value="ERROR">ERROR</option>
                      </select>
                    </div>

                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Filter by keyword..."
                        value={logSearchQuery}
                        onChange={(e) => setLogSearchQuery(e.target.value)}
                        className="w-full bg-zinc-950 text-zinc-300 text-[11px] rounded border border-zinc-800 py-0.5 pl-6 pr-2 focus:outline-none"
                      />
                      <svg className="w-3.5 h-3.5 text-zinc-700 absolute left-1.5 top-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>

                  {/* Terminal Output */}
                  <div className="flex-1 p-5 overflow-y-auto max-h-[300px] font-mono text-[11px] leading-relaxed flex flex-col gap-1">
                    {/* Simulated terminal warning banner */}
                    {terminalError && (
                      <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-2.5 rounded-lg mb-3 font-semibold flex items-center gap-2 animate-shake select-all">
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span>{terminalError}</span>
                      </div>
                    )}

                    {filteredLogs.length === 0 ? (
                      <div className="text-zinc-700 italic py-6 text-center">
                        {logs.length === 0 ? "Log file empty. Trigger operations to populate logs!" : "No logs matching current filters."}
                      </div>
                    ) : (
                      filteredLogs.map((log) => (
                        <div key={log.id} className="hover:bg-zinc-900/40 rounded px-1 flex gap-1">
                          <span className="text-zinc-655 shrink-0 font-light select-none">
                            {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ""}
                          </span>
                          
                          <span
                            className={`shrink-0 font-bold select-none ${
                              log.level === "DEBUG" ? "text-emerald-500/80" : ""
                            } ${
                              log.level === "INFO" ? "text-indigo-400" : ""
                            } ${
                              log.level === "WARN" ? "text-amber-500" : ""
                            } ${
                              log.level === "ERROR" ? "text-rose-500" : ""
                            }`}
                          >
                            [{log.level}]
                          </span>
                          
                          <span className="text-zinc-300 select-all">{log.message}</span>
                        </div>
                      ))
                    )}
                    <div ref={terminalEndRef} />
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: STRUCTURAL PATTERNS PLAYGROUND */}
          {activeTab === "structural" && (
            <div className="flex flex-col gap-6 animate-fadeIn">
              
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-4 flex gap-3.5 items-start">
                <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-purple-300">Structural Patterns Sandbox</h4>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                    This playground integrates both the **Adapter Pattern** (translating snake_case external DB profiles into camelCase application objects) and the **Decorator Pattern** (adding JWT Bearer token authentication and security logs automatically around route handlers). Change authorization in the header to observe the results.
                  </p>
                </div>
              </div>

              {/* Main structural panel */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Left Legacy DB Picker */}
                <div className="xl:col-span-4 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5 backdrop-blur-sm shadow-xl flex flex-col gap-5">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 pb-2 border-b border-zinc-850">
                      Mock Remote Database
                    </h3>
                    <p className="text-[11px] text-zinc-550 mt-1">
                      Choose a user stored in the third-party legacy REST API database.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {legacyUsers.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          setSelectedLegacyId(u.id);
                          setImportedUser(null);
                          setAdapterPipelineStep("idle");
                          setDecoratorStatus("idle");
                        }}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                          selectedLegacyId === u.id
                            ? "bg-purple-500/10 text-purple-300 border-purple-500/30 shadow-md"
                            : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:bg-zinc-900/40 hover:text-zinc-200"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-zinc-800 text-[10px] font-bold text-zinc-300 flex items-center justify-center font-mono">
                            DB
                          </div>
                          <div>
                            <span className="font-bold text-xs block">{u.name}</span>
                            <span className="text-[9px] font-mono text-zinc-555">{u.id}</span>
                          </div>
                        </div>
                        <span className="text-[9px] uppercase tracking-widest text-zinc-650 bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded font-mono">
                          JSON
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Import trigger */}
                  <button
                    onClick={handleImportLegacyUser}
                    disabled={importLoading}
                    className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition duration-300 flex items-center justify-center gap-2 transform active:scale-[0.98] shadow-lg shadow-purple-500/10 disabled:opacity-50 mt-1"
                  >
                    {importLoading ? (
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4" />
                      </svg>
                    )}
                    Import via UserAdapter
                  </button>
                </div>

                {/* Right Interactive Trace Panel */}
                <div className="xl:col-span-8 bg-zinc-950 border border-zinc-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-5 min-h-[420px]">
                  
                  {/* Step 1: Decorator Pipeline Evaluation */}
                  <div className="bg-zinc-900/50 border border-zinc-855 rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                        Decorator Guard Evaluation
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-950 border border-zinc-855 font-mono text-[9px] text-zinc-555">
                        auth: <strong>{authState.toUpperCase()}</strong>
                      </span>
                    </div>

                    {/* Progress Dots Flow */}
                    <div className="flex items-center justify-between px-4 py-2 text-center text-[10px] text-zinc-500 font-mono">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold font-sans">
                          1
                        </div>
                        <span>Client Request</span>
                      </div>
                      
                      <div className="flex-1 h-0.5 bg-zinc-800 mx-2 relative">
                        <div className={`absolute inset-0 bg-purple-500 transition-all duration-700 ${decoratorStatus !== "idle" ? "w-full" : "w-0"}`} />
                      </div>

                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold font-sans transition ${
                          decoratorStatus === "idle" ? "bg-zinc-900 border border-zinc-800 text-zinc-650" : ""
                        } ${
                          decoratorStatus === "evaluating" ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 animate-pulse" : ""
                        } ${
                          decoratorStatus === "allowed" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : ""
                        } ${
                          decoratorStatus === "blocked" ? "bg-rose-500/20 text-rose-400 border border-rose-500/40" : ""
                        }`}>
                          {decoratorStatus === "allowed" ? "✓" : decoratorStatus === "blocked" ? "✗" : "2"}
                        </div>
                        <span>@withAuth Decorator</span>
                      </div>

                      <div className="flex-1 h-0.5 bg-zinc-800 mx-2 relative">
                        <div className={`absolute inset-0 bg-emerald-500 transition-all duration-700 ${decoratorStatus === "allowed" ? "w-full" : "w-0"}`} />
                      </div>

                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold font-sans transition ${
                          decoratorStatus === "allowed" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-zinc-900 border border-zinc-800 text-zinc-650"
                        }`}>
                          3
                        </div>
                        <span>API Controller</span>
                      </div>
                    </div>

                    {/* Decorator status messages */}
                    {decoratorFeedback && (
                      <div className={`p-2.5 rounded-lg border text-xs font-mono select-all ${
                        decoratorStatus === "allowed" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : ""
                      } ${
                        decoratorStatus === "blocked" ? "bg-rose-500/10 border-rose-500/20 text-rose-400 animate-shake" : ""
                      }`}>
                        {decoratorFeedback}
                      </div>
                    )}
                  </div>

                  {/* Step 2: Adapter Ingestion Pipeline */}
                  <div className="bg-zinc-900/50 border border-zinc-855 rounded-2xl p-4 flex flex-col gap-4 flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        Adapter Transformation pipeline
                      </span>
                      <span className="text-[9px] font-mono text-zinc-555">
                        Input: {selectedLegacyId}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center flex-1">
                      {/* Source Legacy Payload (Left) */}
                      <div className="md:col-span-5 bg-zinc-950 border border-zinc-855 rounded-xl p-3 text-[10px] font-mono text-indigo-300 max-h-[160px] overflow-y-auto select-all relative">
                        <div className="absolute top-1.5 right-1.5 text-[8px] uppercase text-zinc-650 font-bold bg-zinc-900 px-1 border border-zinc-850">
                          External Legacy
                        </div>
                        <pre>{JSON.stringify(activeLegacyUserRaw, null, 2)}</pre>
                      </div>

                      {/* Animated Connector (Middle) */}
                      <div className="md:col-span-1 flex md:flex-col justify-center items-center gap-1.5 py-2">
                        <span className={`w-2 h-2 rounded-full transition-all duration-300 ${adapterPipelineStep === "fetching" ? "bg-indigo-400 animate-ping" : "bg-zinc-800"}`} title="Fetching" />
                        <span className={`w-2 h-2 rounded-full transition-all duration-300 ${adapterPipelineStep === "adapting" ? "bg-purple-400 animate-ping" : "bg-zinc-800"}`} title="Adapting" />
                        <span className={`w-2 h-2 rounded-full transition-all duration-300 ${adapterPipelineStep === "success" ? "bg-emerald-400 scale-125" : adapterPipelineStep === "error" ? "bg-rose-500 scale-125" : "bg-zinc-800"}`} title="Terminal" />
                      </div>

                      {/* Adapted Modern Payload (Right) */}
                      <div className="md:col-span-5 bg-zinc-950 border border-zinc-855 rounded-xl p-3 text-[10px] font-mono text-emerald-400 max-h-[160px] overflow-y-auto select-all relative min-h-[110px] flex items-center justify-center">
                        <div className="absolute top-1.5 right-1.5 text-[8px] uppercase text-zinc-650 font-bold bg-zinc-900 px-1 border border-zinc-850">
                          Adapted target
                        </div>
                        {importedUser ? (
                          <pre className="w-full">{JSON.stringify(importedUser, null, 2)}</pre>
                        ) : (
                          <span className="text-zinc-650 italic text-[11px] text-center px-4 leading-normal">
                            {adapterPipelineStep === "idle" && "Click 'Import' to execute adapter mapping"}
                            {adapterPipelineStep === "fetching" && "🔄 REST client fetching legacy payload..."}
                            {adapterPipelineStep === "adapting" && "⚙️ UserAdapter mapping snake_case to standard model..."}
                            {adapterPipelineStep === "error" && "❌ Pipeline stopped. Check security authorization."}
                          </span>
                        )}
                      </div>
                    </div>

                    {adapterFeedback && (
                      <div className={`p-2.5 rounded-lg border text-xs leading-normal font-sans ${
                        adapterPipelineStep === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                      }`}>
                        {adapterFeedback}
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 5: BEHAVIORAL PATTERNS (STRATEGY & OBSERVER) */}
          {activeTab === "behavioral" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
              
              {/* Controls Column (Strategy Selector + Observer Subscription Checklist) */}
              <div className="xl:col-span-6 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-6">
                <div>
                  <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                    Behavioral Sandbox Playground
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Select a dynamic Payment Strategy, toggle active Pub/Sub Observer event subscribers, and watch the visual process stream logs live.
                  </p>
                </div>

                {/* Subscriptions Observer Checklist widget */}
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850 flex flex-col gap-3">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
                      Active Observers System (Pub/Sub)
                    </span>
                    <span className="text-[9px] font-mono text-zinc-600 lowercase italic">select subscribers</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: "email", label: "Email Alert Observer", desc: "Sends custom mock logs on events" },
                      { key: "sms", label: "SMS Gateway Observer", desc: "Sends custom text pings on events" },
                      { key: "security", label: "Security Audit Subscriber", desc: "Audits detailed trace warnings" },
                      { key: "analytics", label: "Analytics Ingestion Subscriber", desc: "Aggregates usage event payloads" },
                    ].map((sub) => {
                      const isSubbed = activeObservers.includes(sub.key);
                      return (
                        <button
                          key={sub.key}
                          type="button"
                          onClick={() => handleToggleObserver(sub.key)}
                          className={`p-2.5 rounded-xl border text-left flex gap-2.5 items-start transition ${
                            isSubbed
                              ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                              : "bg-zinc-900/40 text-zinc-550 border-zinc-900"
                          }`}
                        >
                          <div className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                            isSubbed ? "bg-indigo-500 border-indigo-400 text-white" : "border-zinc-700 bg-transparent"
                          }`}>
                            {isSubbed && "✓"}
                          </div>
                          <div>
                            <span className="font-bold block text-[11px]">{sub.label}</span>
                            <span className="text-[9px] text-zinc-500 block leading-tight mt-0.5">{sub.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Strategy Payment selector form */}
                <form onSubmit={handleProcessPayment} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      Dynamic Strategy Selection
                    </span>
                    <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-850">
                      {[
                        { key: "credit_card", label: "Card" },
                        { key: "paypal", label: "PayPal" },
                        { key: "crypto", label: "Crypto" },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(item.key as any);
                            setPaySuccessMessage("");
                            setPayErrorMessage("");
                            setPayPipelineStep("idle");
                            setPayDecoratorStatus("idle");
                          }}
                          className={`py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                            paymentMethod === item.key
                              ? "bg-purple-500 text-white shadow shadow-purple-500/20"
                              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Amount */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      <span>Transaction Amount</span>
                      <span className="text-purple-400 font-bold font-mono">${paymentAmount.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="500"
                      step="0.01"
                      value={paymentAmount}
                      onChange={(e) => {
                        setPaymentAmount(Number(e.target.value));
                        setPaySuccessMessage("");
                        setPayErrorMessage("");
                      }}
                      className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>

                  {/* Dynamic strategy fields */}
                  <div className="bg-zinc-950/80 p-4 rounded-2xl border border-zinc-855 text-xs flex flex-col gap-3">
                    {paymentMethod === "credit_card" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1 col-span-2">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">Card Number</label>
                          <input
                            type="text"
                            value={ccNumber}
                            onChange={(e) => setCcNumber(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 font-mono text-zinc-200"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">Holder Name</label>
                          <input
                            type="text"
                            value={ccHolder}
                            onChange={(e) => setCcHolder(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 text-zinc-200"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">CVV</label>
                          <input
                            type="text"
                            value={ccCvv}
                            onChange={(e) => setCcCvv(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 font-mono text-zinc-200"
                          />
                        </div>
                      </div>
                    )}

                    {paymentMethod === "paypal" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">PayPal Email</label>
                          <input
                            type="email"
                            value={ppEmail}
                            onChange={(e) => setPpEmail(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 text-zinc-200"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">Wallet Password</label>
                          <input
                            type="password"
                            value={ppPassword}
                            onChange={(e) => setPpPassword(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 font-mono text-zinc-200"
                          />
                        </div>
                      </div>
                    )}

                    {paymentMethod === "crypto" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1 col-span-2">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">Ledger Wallet Destination Address</label>
                          <input
                            type="text"
                            value={cryptoAddress}
                            onChange={(e) => setCryptoAddress(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 font-mono text-zinc-200 text-[11px]"
                          />
                        </div>
                        <div className="flex flex-col gap-1 col-span-2">
                          <label className="text-[10px] uppercase font-bold text-zinc-500">Blockchain Network</label>
                          <select
                            value={cryptoNetwork}
                            onChange={(e) => setCryptoNetwork(e.target.value)}
                            className="bg-zinc-900 border border-zinc-850 rounded px-2.5 py-1.5 text-zinc-300"
                          >
                            <option value="Ethereum ERC20">Ethereum ERC20</option>
                            <option value="Solana SPL">Solana SPL</option>
                            <option value="Bitcoin Mainnet">Bitcoin Mainnet</option>
                            <option value="Avalanche C-Chain">Avalanche C-Chain</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Feedback Messages */}
                  {payErrorMessage && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 leading-relaxed animate-shake">
                      <strong>Processing Error:</strong> {payErrorMessage}
                    </div>
                  )}

                  {paySuccessMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 leading-relaxed">
                      <strong>Transaction Approved:</strong> {paySuccessMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={payLoading}
                    className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition transform active:scale-[0.98] shadow-lg shadow-purple-500/15 flex items-center justify-center gap-2"
                  >
                    {payLoading ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    )}
                    Execute Payment Strategy
                  </button>
                </form>
              </div>

              {/* Right Visual Auditing pipeline */}
              <div className="xl:col-span-6 flex flex-col gap-6">
                
                {/* Visual Pipeline Graph */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 relative overflow-hidden min-h-[220px]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                    Behavioral Pipeline trace
                  </span>

                  <div className="flex flex-col gap-3 justify-between flex-1 mt-2 text-xs font-mono">
                    {/* step 1 auth decorated */}
                    <div className="flex justify-between items-center p-2 rounded bg-zinc-900 border border-zinc-850">
                      <span className="text-zinc-500">1. Authenticator Guard:</span>
                      <span className={`font-bold ${
                        payDecoratorStatus === "allowed" ? "text-emerald-400" : payDecoratorStatus === "blocked" ? "text-rose-500 animate-shake" : "text-zinc-500"
                      }`}>
                        {payDecoratorStatus === "allowed" && "✓ ACCESS GRANTED"}
                        {payDecoratorStatus === "blocked" && "✗ ACCESS BLOCKED (401)"}
                        {payDecoratorStatus === "evaluating" && "🔄 EVALUATING HEADERS..."}
                        {payDecoratorStatus === "idle" && "STANDBY"}
                      </span>
                    </div>

                    {/* step 2 strategy execution */}
                    <div className="flex justify-between items-center p-2 rounded bg-zinc-900 border border-zinc-850">
                      <span className="text-zinc-500">2. Strategy Processor:</span>
                      <span className={`font-bold ${
                        payPipelineStep === "strategy" ? "text-indigo-400 animate-pulse" : payPipelineStep === "success" || payPipelineStep === "notifying" ? "text-emerald-400" : payPipelineStep === "error" ? "text-rose-500" : "text-zinc-500"
                      }`}>
                        {payPipelineStep === "idle" && "STANDBY"}
                        {payPipelineStep === "strategy" && "🔄 RUNNING STRATEGY CAPTURE..."}
                        {(payPipelineStep === "notifying" || payPipelineStep === "success") && `✓ ${paymentMethod.toUpperCase()} COMPLETE`}
                        {payPipelineStep === "error" && "✗ STRATEGY TERMINATED"}
                      </span>
                    </div>

                    {/* step 3 observer alerts */}
                    <div className="flex justify-between items-center p-2 rounded bg-zinc-900 border border-zinc-850">
                      <span className="text-zinc-500">3. Pub/Sub Observers:</span>
                      <span className={`font-bold ${
                        payPipelineStep === "notifying" ? "text-purple-400 animate-pulse" : payPipelineStep === "success" ? "text-emerald-400" : payPipelineStep === "error" ? "text-rose-500" : "text-zinc-500"
                      }`}>
                        {payPipelineStep === "idle" && "STANDBY"}
                        {payPipelineStep === "strategy" && "AWAITING TRANSACTION..."}
                        {payPipelineStep === "notifying" && `🔄 ALERTING SUBSCRIBERS (${activeObservers.length})...`}
                        {payPipelineStep === "success" && `✓ OBSERVERS NOTIFIED (${activeObservers.length})`}
                        {payPipelineStep === "error" && "✗ EVENT CANCELED"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Strategy Payment code visualizer */}
                <div className="bg-zinc-955 border border-zinc-855 rounded-3xl p-5 shadow-xl flex flex-col gap-3 font-mono text-xs flex-1">
                  <div className="flex justify-between items-center text-zinc-500 pb-2 border-b border-zinc-855">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      Strategy Execution Blocks
                    </span>
                    <span className="text-[10px]">TypeScript</span>
                  </div>
                  <pre className="flex-1 overflow-x-auto text-indigo-300 leading-relaxed font-mono whitespace-pre select-all pt-2 max-h-[170px]">
                    <code>{generatePaymentCode()}</code>
                  </pre>
                </div>

              </div>

            </div>
          )}

          {/* TAB 6: ARCHITECTURAL GUIDE */}
          {activeTab === "guide" && (
            <div className="flex flex-col gap-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Singleton Card */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                    S
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Singleton Logger</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Restricts instantiation to a single unique object across the entire application runtime. Our implementation resolves concurrent race conditions cleanly.
                    </p>
                  </div>
                  <div className="h-px bg-zinc-850 my-1" />
                  <div className="text-xs font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-zinc-500 block mb-1 font-bold text-[10px] uppercase">Core Benefit:</span>
                      <p className="text-zinc-300">Guarantees a single point of disk-writing access. Avoids concurrent locks on `app.log` and maintains sequential auditing integrity.</p>
                    </div>
                    <div className="mt-4 border-t border-zinc-900 pt-3">
                      <span className="text-indigo-400 font-bold block text-[10px] uppercase">Code signature:</span>
                      <span className="text-zinc-500 text-[10px]">private static instance;</span>
                    </div>
                  </div>
                </div>

                {/* Factory Card */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                    F
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Notification Factory</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Decouples the client layer from specific service instantiations. Client asks for a type (e.g. SMS) and factory returns a concrete notification instance.
                    </p>
                  </div>
                  <div className="h-px bg-zinc-850 my-1" />
                  <div className="text-xs font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-zinc-500 block mb-1 font-bold text-[10px] uppercase">Core Benefit:</span>
                      <p className="text-zinc-300">Promotes loose coupling. We can easily register new services (e.g. WhatsApp) in the Factory class without rewriting client controllers.</p>
                    </div>
                    <div className="mt-4 border-t border-zinc-900 pt-3">
                      <span className="text-purple-400 font-bold block text-[10px] uppercase">Code signature:</span>
                      <span className="text-zinc-500 text-[10px]">NotificationFactory.create(type);</span>
                    </div>
                  </div>
                </div>

                {/* Builder Card */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                    B
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">User Builder</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Deconstructs complex object building. It provides a readable, fluent programmatic API (`.withEmail().withAge()`) and performs final validations prior to instantiation.
                    </p>
                  </div>
                  <div className="h-px bg-zinc-850 my-1" />
                  <div className="text-xs font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-zinc-500 block mb-1 font-bold text-[10px] uppercase">Core Benefit:</span>
                      <p className="text-zinc-300">Eliminates the "telescoping constructor" anti-pattern (constructors with infinite arguments) and ensures half-built instances aren't leaked.</p>
                    </div>
                    <div className="mt-4 border-t border-zinc-900 pt-3">
                      <span className="text-emerald-400 font-bold block text-[10px] uppercase">Code signature:</span>
                      <span className="text-zinc-500 text-[10px]">new UserBuilder().withAge().build();</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Structural & Behavioral Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                
                {/* Adapter & Decorator Card */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                    A
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Structural (Adapter & Decorator)</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Adapter acts as a translator mapping legacy incompatible database objects (`given_name` ➡️ `firstName`) into standard schemas. Decorator `withAuth` intercepts API handlers, checking and auditing authentication Bearer tokens statically.
                    </p>
                  </div>
                  <div className="h-px bg-zinc-850 my-1" />
                  <div className="text-xs font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-zinc-500 block mb-1 font-bold text-[10px] uppercase">Core Benefit:</span>
                      <p className="text-zinc-300">Decouples core routes from legacy schema dependencies and filters authorization audits globally and modularly.</p>
                    </div>
                    <div className="mt-4 border-t border-zinc-900 pt-3">
                      <span className="text-purple-400 font-bold block text-[10px] uppercase">Code signatures:</span>
                      <span className="text-zinc-500 text-[10px]">class UserAdapter ... / withAuth(handler)</span>
                    </div>
                  </div>
                </div>

                {/* Strategy & Observer Card */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 backdrop-blur-sm shadow-xl flex flex-col gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                    B
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Behavioral (Strategy & Observer)</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Strategy delegates calculations dynamically (Credit Card, PayPal, Crypto payment methods). Observer sets up a Pub/Sub notifier alerting checking observers dynamically on business processes.
                    </p>
                  </div>
                  <div className="h-px bg-zinc-850 my-1" />
                  <div className="text-xs font-mono bg-zinc-950 p-3 rounded-xl border border-zinc-850 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-zinc-500 block mb-1 font-bold text-[10px] uppercase">Core Benefit:</span>
                      <p className="text-zinc-300">Enables dynamic, interchangeable code routines and decouples notification alert architectures completely from transaction flows.</p>
                    </div>
                    <div className="mt-4 border-t border-zinc-900 pt-3">
                      <span className="text-indigo-400 font-bold block text-[10px] uppercase">Code signatures:</span>
                      <span className="text-zinc-500 text-[10px]">processor.setStrategy() / eventSystem.notify()</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-900 bg-zinc-950 py-6 text-center text-xs text-zinc-650 font-mono">
        <p>© 2026 Sandbox Environment. Built with Next.js App Router and Vanilla-tailored CSS.</p>
      </footer>
    </div>
  );
}
