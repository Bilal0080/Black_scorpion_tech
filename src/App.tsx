/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Lock, 
  Smartphone, 
  Laptop, 
  MapPin, 
  Globe, 
  Search, 
  AlertTriangle, 
  CheckCircle2,
  Cpu,
  Fingerprint,
  EyeOff,
  Zap,
  Terminal as TerminalIcon,
  ChevronRight,
  Info,
  Radar,
  Crosshair,
  Wifi,
  HardDrive,
  Bug,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Moon,
  Sun,
  ShieldCheck,
  Server,
  ShieldOff,
  Camera,
  Eye,
  Download,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { getSecurityAdvice } from './lib/gemini.ts';

// --- Types ---

interface TrafficData {
  time: string;
  incoming: number;
  outgoing: number;
}

interface Connection {
  id: string;
  ip: string;
  port: number;
  status: 'active' | 'blocked' | 'suspect';
  protocol: string;
}

interface FirewallRule {
  id: string;
  type: 'IP' | 'PORT';
  protocol: 'TCP' | 'UDP' | 'ALL';
  group?: string;
  value: string;
  enabled: boolean;
}

interface IntrusionAlert {
  id: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  source: string;
  threatType?: string;
}

interface CustomPattern {
  id: string;
  pattern: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface SecurityCheck {
  id: string;
  label: string;
  status: 'secure' | 'warning' | 'danger';
  value: string;
}

interface NetworkInfo {
  ip: string;
  location: string;
  isp: string;
  coords?: { lat: number; lng: number };
}

// --- Components ---

const Header = ({ theme, toggleTheme, isLoggedIn, login, logout }: { theme: 'dark' | 'light', toggleTheme: () => void, isLoggedIn: boolean, login: () => void, logout: () => void }) => (
  <header className="border-b border-brand-border py-4 px-6 flex justify-between items-center bg-brand-bg/80 backdrop-blur-md sticky top-0 z-50 transition-colors">
    <div className="flex items-center gap-3">
      <motion.div 
        whileHover={{ rotate: [0, -10, 10, 0] }}
        className="w-10 h-10 bg-brand-primary rounded flex items-center justify-center relative overflow-hidden group cursor-pointer"
      >
        <div className="absolute inset-0 bg-brand-primary/20 group-hover:bg-brand-primary/40 transition-colors" />
        <Bug className="text-black w-6 h-6 relative z-10 group-hover:scale-110 transition-transform" />
      </motion.div>
      <div>
        <h1 className="text-xl font-bold tracking-tighter uppercase italic glow-text">Black Scorpion</h1>
        <p className="text-[10px] font-mono opacity-50 uppercase tracking-[0.2em] flex items-center gap-2">
          Tech Security <span className="w-1 h-1 bg-brand-primary rounded-full animate-pulse" /> Global
        </p>
      </div>
    </div>
    <div className="flex items-center gap-6">
      <div className="hidden md:flex gap-4 font-mono text-[11px] uppercase tracking-wider items-center">
        <button 
          onClick={isLoggedIn ? logout : login}
          className={`flex items-center gap-2 px-3 py-1.5 rounded border transition-all ${
            isLoggedIn 
              ? 'border-brand-primary/30 text-brand-primary hover:bg-brand-primary/10' 
              : 'border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10'
          }`}
        >
          <Lock className="w-3 h-3" />
          {isLoggedIn ? 'Session Active' : 'Authenticate'}
        </button>
        <button 
          onClick={toggleTheme}
          className="p-2 hover:bg-brand-primary/10 rounded-full transition-colors group mr-2"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-brand-primary group-hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-brand-primary group-hover:-rotate-12 transition-transform" />
          )}
        </button>
        <span className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
          Network Guard Active
        </span>
        <span className="opacity-40">System_ID: BST-986</span>
      </div>
      <div className="h-8 w-8 rounded-full border border-brand-border overflow-hidden bg-gray-900 flex items-center justify-center">
        <Bug className="w-4 h-4 text-brand-primary opacity-50" />
      </div>
    </div>
  </header>
);

const SecurityCard = ({ children, title, icon: Icon, value, delay = 0 }: { children?: React.ReactNode, title: string, icon: any, value?: string, delay?: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="bg-brand-card border border-brand-border rounded-xl p-4 glow-border h-full transition-colors group hover:border-brand-primary/40"
  >
    <div className="flex justify-between items-start mb-3">
      <div className="p-2 bg-gray-900 border border-brand-border rounded-lg text-brand-primary group-hover:scale-110 transition-transform">
        <Icon className="w-5 h-5" />
      </div>
      {value && (
        <span className="font-mono text-[10px] text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/20">
          {value}
        </span>
      )}
    </div>
    <h3 className="text-sm font-medium uppercase tracking-wide mb-1 opacity-70 italic">{title}</h3>
    {children}
  </motion.div>
);

const Terminal = ({ logs }: { logs: string[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-black border border-brand-border rounded-lg font-mono text-[11px] overflow-hidden"
    >
      <div className="bg-brand-border/30 px-3 py-1 flex justify-between items-center border-b border-brand-border uppercase tracking-tight">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3 h-3 opacity-50 text-brand-primary" />
          <span className="opacity-50 text-[9px] font-bold">DEBUG_CONSOLE v1.5.0</span>
        </div>
        <div className="flex gap-1.5 font-sans">
          <div className="w-2 h-2 rounded-full bg-red-500/50" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
          <div className="w-2 h-2 rounded-full bg-green-500/50" />
        </div>
      </div>
      <div ref={scrollRef} className="p-3 h-48 overflow-y-auto space-y-1 text-gray-400">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-2 font-mono">
            <span className="text-brand-primary/60 shrink-0 select-none">[{new Date().toLocaleTimeString()}]</span>
            <span className={log.includes('CRITICAL') || log.includes('ALERT') ? 'text-red-400 font-bold' : log.includes('WARNING') ? 'text-yellow-400' : ''}>{log}</span>
          </div>
        ))}
        {logs.length === 0 && <div className="opacity-30 italic">Waiting for system signals...</div>}
      </div>
    </motion.div>
  );
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('bst-theme') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('bst-theme', newTheme);
  };

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [theme]);

  const [logs, setLogs] = useState<string[]>([]);
  const [network, setNetwork] = useState<NetworkInfo | null>(null);
  const [chatQuery, setChatQuery] = useState('');
  const [chatResponse, setChatResponse] = useState<string | null>(null);
  const [isConsulting, setIsConsulting] = useState(false);
  const [securityScore, setSecurityScore] = useState(72);
  const [imei, setImei] = useState<string>('REDACTED');
  const [isScanningHardware, setIsScanningHardware] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  // Traffic State
  const [traffic, setTraffic] = useState<TrafficData[]>([]);
  const [activeConnections, setActiveConnections] = useState<Connection[]>([]);

  // Firewall State
  const [firewallRules, setFirewallRules] = useState<FirewallRule[]>([
    { id: 'f1', type: 'PORT', protocol: 'TCP', group: 'Services', value: '23', enabled: true },
    { id: 'f2', type: 'IP', protocol: 'ALL', group: 'Whitelisted', value: '192.168.1.104', enabled: false }
  ]);
  const [newRuleType, setNewRuleType] = useState<'IP' | 'PORT'>('IP');
  const [newRuleProtocol, setNewRuleProtocol] = useState<'TCP' | 'UDP' | 'ALL'>('ALL');
  const [newRuleGroup, setNewRuleGroup] = useState('');
  const [newRuleValue, setNewRuleValue] = useState('');
  const [firewallSearch, setFirewallSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [firewallProtocolFilter, setFirewallProtocolFilter] = useState<'ALL' | 'TCP' | 'UDP'>('ALL');
  const [firewallStatusFilter, setFirewallStatusFilter] = useState<'ALL' | 'ENABLED' | 'DISABLED'>('ALL');
  const [autoBlockDuration, setAutoBlockDuration] = useState(30); // minutes
  const [portScanDuration, setPortScanDuration] = useState(600); // ms per port
  const [googleHubStatus, setGoogleHubStatus] = useState<'IDLE' | 'REPORTING' | 'SECURED'>('IDLE');

  // IDS State
  const [alerts, setAlerts] = useState<IntrusionAlert[]>([]);
  const [idsStatus, setIdsStatus] = useState<'active' | 'scanning' | 'alert'>('active');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string>('GUEST_774');
  const [isLockedDown, setIsLockedDown] = useState(false);
  const [isDeviceSynced, setIsDeviceSynced] = useState(false);
  const [isCapturingFace, setIsCapturingFace] = useState(false);
  const [capturedFaceUrl, setCapturedFaceUrl] = useState<string | null>(null);
  const [isBioMonitorActive, setIsBioMonitorActive] = useState(false);
  const [bioScannerStatus, setBioScannerStatus] = useState<'IDLE' | 'SCANNING' | 'MATCH_FOUND' | 'INTRUDER'>('IDLE');
  const [matchHistory, setMatchHistory] = useState<{timestamp: string, userId: string}[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isBioMonitorActive && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(err => {
          console.error("Camera access denied:", err);
          setLogs(prev => [...prev, "ERROR: Camera access denied. Biometric monitor failed."]);
          setIsBioMonitorActive(false);
        });
    } else {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    }
  }, [isBioMonitorActive]);

  // VPN State
  const [vpnStatus, setVpnStatus] = useState<'DISCONNECTED' | 'CONNECTING' | 'CONNECTED'>('DISCONNECTED');
  const [vpnLocation, setVpnLocation] = useState<string | null>(null);
  const [isPingingServers, setIsPingingServers] = useState(false);
  const [vpnServers, setVpnServers] = useState([
    { id: 'v1', name: 'Zurich, Switzerland', country: 'CH', latency: 42 },
    { id: 'v2', name: 'Reykjavík, Iceland', country: 'IS', latency: 65 },
    { id: 'v3', name: 'Singapore', country: 'SG', latency: 120 },
    { id: 'v4', name: 'Panama City, Panama', country: 'PA', latency: 88 },
  ]);
  const [vpnSearch, setVpnSearch] = useState('');
  const [customPatterns, setCustomPatterns] = useState<CustomPattern[]>([
    { id: 'p1', pattern: 'EXFILTRATION', severity: 'critical' },
    { id: 'p2', pattern: 'ROOT', severity: 'high' },
    { id: 'p3', pattern: 'KERNEL', severity: 'medium' }
  ]);
  const [newPattern, setNewPattern] = useState('');
  const [newPatternSeverity, setNewPatternSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');

  // Audio Feedback Logic
  const playAlertSound = (type: 'ALARM' | 'BEEP') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'ALARM') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.5);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      } else {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      }

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.8);
    } catch (e) {
      console.warn("Audio Context blocked or not supported", e);
    }
  };

  useEffect(() => {
    if (bioScannerStatus === 'INTRUDER') {
      playAlertSound('ALARM');
    }
  }, [bioScannerStatus]);

  useEffect(() => {
    // Simulated scan on load
    const bootLogs = [
      "Initializing core kernel...",
      "Black Scorpion Sentinel standing by.",
      "Scanning device identifiers...",
      "WARNING: Browser hardware sandbox active.",
      "Fetching public network endpoint..."
    ];

    bootLogs.forEach((log, i) => {
      setTimeout(() => {
        setLogs(prev => [...prev, log]);
      }, i * 400);
    });

    fetchIPData();

    // Initialize traffic data
    const initialTraffic = Array.from({ length: 20 }, (_, i) => ({
      time: i.toString(),
      incoming: Math.floor(Math.random() * 50) + 10,
      outgoing: Math.floor(Math.random() * 30) + 5
    }));
    setTraffic(initialTraffic);

    // Initial connections
    setActiveConnections([
      { id: 'c1', ip: '13.249.12.3', port: 443, status: 'active', protocol: 'HTTPS' },
      { id: 'c2', ip: '45.2.140.22', port: 8080, status: 'suspect', protocol: 'TCP' },
      { id: 'c3', ip: '172.217.16.14', port: 443, status: 'active', protocol: 'QUIC' }
    ]);

    // Live traffic simulation
    const trafficInterval = setInterval(() => {
      setTraffic(prev => {
        const next = [...prev.slice(1), {
          time: (parseInt(prev[prev.length - 1].time) + 1).toString(),
          incoming: Math.floor(Math.random() * 50) + 10,
          outgoing: Math.floor(Math.random() * 30) + 5
        }];
        
        // IDS Simulation: occurasional anomalies
        const shouldAlert = Math.random() > 0.95;
        const matchedPatternObj = shouldAlert ? customPatterns[Math.floor(Math.random() * customPatterns.length)] : null;
        
        if (shouldAlert) {
          const sourceIp = `45.2.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
          const mockAlert: IntrusionAlert = {
            id: Math.random().toString(36).substring(2, 7),
            timestamp: new Date().toLocaleTimeString(),
            severity: matchedPatternObj ? matchedPatternObj.severity : (Math.random() > 0.7 ? 'high' : 'medium'),
            message: matchedPatternObj 
              ? `PATTERN_MATCH: ${matchedPatternObj.pattern} signature detected in packet stream`
              : "Brute-force account attempt detected post-flash",
            source: sourceIp
          };
          setAlerts(prevA => [mockAlert, ...prevA].slice(0, 10));
          setIdsStatus('alert');
          setLogs(prevL => [...prevL, `IDS_ALERT: ${mockAlert.message} from ${mockAlert.source}`]);
          
          // Auto-block if high or critical severity
          if (mockAlert.severity === 'high' || mockAlert.severity === 'critical') {
            autoBlockIp(sourceIp);
          }
          
          setTimeout(() => setIdsStatus('active'), 5000);
        }

        return next;
      });
    }, 3000);

    return () => clearInterval(trafficInterval);
  }, []);

  const fetchIPData = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setNetwork(prev => ({
        ip: data.ip,
        location: "Locating via Geolocation API...",
        isp: "Gathering ISP data...",
        ...prev
      }));
      setLogs(prev => [...prev, `Public IP detected: ${data.ip}`]);
    } catch (e) {
      setLogs(prev => [...prev, "ERROR: Failed to fetch public IP endpoint."]);
    }
  };

  const login = () => {
    setLogs(prev => [...prev, "AUTH: Authenticating session via secure handshake..."]);
    setTimeout(() => {
      setIsLoggedIn(true);
      setUserId("USR_BS_9921");
      setLogs(prev => [...prev, "AUTH: Session verified. Encrypted vault unlocked."]);
      setSecurityScore(prev => Math.min(100, prev + 10));
    }, 1500);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUserId("GUEST_774");
    setImei("REDACTED");
    setLogs(prev => [...prev, "AUTH: Session terminated. Identifiers cleared."]);
  };

  const scanHardware = () => {
    if (!isLoggedIn) {
      setLogs(prev => [...prev, "CRITICAL: Authentication REQUIRED to probe hardware identifiers."]);
      setIdsStatus('alert');
      setTimeout(() => setIdsStatus('active'), 3000);
      return;
    }
    setIsScanningHardware(true);
    setLogs(prev => [...prev, "PROBING: Requesting Hardware ID (MEID/IMEI)..."]);

    // Web Browsers cannot access IMEI directly for security reasons
    setTimeout(() => {
      const entropy = Math.random().toString(36).substring(7).toUpperCase();
      const mockSerial = `SN-${entropy}-BS`;
      
      // Attempt to get device info
      const cores = (navigator as any).hardwareConcurrency || '??';
      const memory = (navigator as any).deviceMemory || '??';
      
      setLogs(prev => [
        ...prev, 
        `IDENT: Detected ${cores} core CPU / ${memory}GB RAM.`,
        "FAILURE: IMEI access denied by Browser Security Sandbox (FRP Protected)."
      ]);
      
      setImei(mockSerial); // Using a unique session ID / Serial as a placeholder
      setIsScanningHardware(false);
      setSecurityScore(prev => Math.min(100, prev + 5));
    }, 1500);
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setLogs(prev => [...prev, "CRITICAL: Geolocation NOT supported by this agent."]);
      return;
    }

    setIsTracking(true);
    setLogs(prev => [...prev, "Initializing GPS/Satellite Uplink..."]);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setNetwork(prev => ({
          ip: prev?.ip || "UNKNOWN",
          location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          isp: "Precision Lat/Long Acquired",
          coords: { lat: latitude, lng: longitude }
        }));
        setLogs(prev => [...prev, `SUCCESS: Global coordinates acquired at ${latitude}, ${longitude}`]);
        setIsTracking(false);
      },
      (error) => {
        setLogs(prev => [...prev, `CRITICAL: Geolocation denied (${error.message})`]);
        setIsTracking(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const [isScanningPorts, setIsScanningPorts] = useState(false);
  const [openPorts, setOpenPorts] = useState<{port: number, service: string}[]>([]);

  const performQuickScan = () => {
    setIsScanningPorts(true);
    setOpenPorts([]);
    setLogs(prev => [...prev, "PROBE: Initiating rapid port audit on local loopback..."]);
    
    const commonPorts = [
      { port: 80, service: 'HTTP' },
      { port: 443, service: 'HTTPS' },
      { port: 22, service: 'SSH' },
      { port: 21, service: 'FTP' },
      { port: 3000, service: 'DEV_SRV' }
    ];

    commonPorts.forEach((p, i) => {
      setTimeout(() => {
        setLogs(prev => [...prev, `SCAN: Port ${p.port} (${p.service}) detected.`]);
        if (Math.random() > 0.5) {
          setOpenPorts(prev => [...prev, p]);
        }
        if (i === commonPorts.length - 1) {
          setIsScanningPorts(false);
          setLogs(prev => [...prev, "SCAN_COMPLETE: Audit finished. Analysis logged."]);
        }
      }, (i + 1) * portScanDuration);
    });
  };

  const addFirewallRule = (manualValue?: string, manualType?: 'IP' | 'PORT') => {
    const type = manualType || newRuleType;
    const value = manualValue || newRuleValue;

    if (!value.trim()) return;

    const rule: FirewallRule = {
      id: Math.random().toString(36).substring(2, 11),
      type,
      protocol: manualType ? 'ALL' : newRuleProtocol,
      group: manualType ? 'Auto-Block' : (newRuleGroup.trim() || 'General'),
      value: value.trim(),
      enabled: true
    };
    setFirewallRules(prev => [rule, ...prev]);
    setLogs(prev => [...prev, `FIREWALL: New ${rule.protocol}/${type} rule active [${rule.group}] -> ${value}`]);
    setSecurityScore(prev => Math.min(100, prev + 2));
    setNewRuleValue('');
    setNewRuleGroup('');
  };

  const runBioAnalysis = () => {
    if (!isBioMonitorActive) return;
    
    setBioScannerStatus('SCANNING');
    setLogs(prev => [...prev, "BIO: Analyzing facial landmarks against registered database..."]);
    playAlertSound('BEEP');

    setTimeout(() => {
      // 85% chance of match, 15% chance of intruder simulation
      const isMatch = Math.random() > 0.15;
      
      if (isMatch) {
        setBioScannerStatus('MATCH_FOUND');
        setMatchHistory(prev => [{
          timestamp: new Date().toLocaleTimeString(),
          userId: userId
        }, ...prev].slice(0, 20));
        setLogs(prev => [...prev, "BIO: Identity Verified. Access granted."]);
        playAlertSound('BEEP');
      } else {
        triggerIntruderLockdown();
      }
    }, 2000);
  };

  const triggerIntruderLockdown = () => {
    setBioScannerStatus('INTRUDER');
    setLogs(prev => [...prev, "CRITICAL: AI_CORE detected unknown biometric signature!"]);
    setLogs(prev => [...prev, "SECURITY: Capturing intruder evidence..."]);
    
    // Log high-severity alert
    const newAlert: IntrusionAlert = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toLocaleTimeString(),
      severity: 'high',
      message: "Biometric authentication failure: Unknown face detected",
      source: "AI_BIO_GUARD",
      threatType: "IDENTITY_THEFT_ATTEMPT"
    };
    setAlerts(prev => [newAlert, ...prev].slice(0, 10));
    
    // Use a specific intruder image for the capture
    setCapturedFaceUrl("https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?q=80&w=256&h=256&auto=format&fit=crop");
    
    setTimeout(() => {
      setIsLockedDown(true);
      setLogs(prev => [...prev, "SYSTEM: Intruder detected. EMERGENCY LOCKDOWN ENGAGED."]);
    }, 1000);
  };

  const toggleBioMonitor = () => {
    if (!isLoggedIn) {
      setLogs(prev => [...prev, "AUTH_ERROR: Biometric enrollment required to start monitor."]);
      return;
    }

    if (isBioMonitorActive) {
      setIsBioMonitorActive(false);
      setBioScannerStatus('IDLE');
      setLogs(prev => [...prev, "BIO: Scanning suspended."]);
    } else {
      setIsBioMonitorActive(true);
      setBioScannerStatus('SCANNING');
      setLogs(prev => [...prev, "BIO: Initializing AI Face Vision system..."]);
      
      // Initial match
      setTimeout(() => {
        setBioScannerStatus('MATCH_FOUND');
        setMatchHistory(prev => [{
          timestamp: new Date().toLocaleTimeString(),
          userId: userId
        }, ...prev].slice(0, 20));
        setLogs(prev => [...prev, "BIO: Identity confirmed. Monitoring for deviations..."]);
      }, 3000);
    }
  };

  const simulateFaceCapture = () => {
    setIsCapturingFace(true);
    setLogs(prev => [...prev, "SYNC: Remote camera activating on synced device..."]);
    
    setTimeout(() => {
      // Simulate face detection
      setLogs(prev => [...prev, "AI_CORE: Pattern match found. Human face detected."]);
      
      setTimeout(() => {
        setIsCapturingFace(false);
        // Using an AI generation placeholder image or similar
        setCapturedFaceUrl("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&auto=format&fit=crop");
        setLogs(prev => [...prev, "SYNC: Intruder image captured and transmitted to laptop workspace."]);
      }, 1500);
    }, 2000);
  };

  const simulateThreat = (type: 'PORT_SCAN' | 'BRUTE_FORCE') => {
    setIsSimulating(true);
    const messages = {
      PORT_SCAN: "Syn-flood pattern detected across sequential ports",
      BRUTE_FORCE: "Rapid authentication failures detected on SSH handler"
    };

    setLogs(prev => [...prev, `SIMULATION: Starting ${type} attack vector...`]);
    
    setTimeout(() => {
      const alert: IntrusionAlert = {
        id: Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toLocaleTimeString(),
        severity: 'high',
        message: messages[type],
        source: `VIRTUAL_${Math.floor(Math.random() * 9999)}`,
        threatType: type
      };
      
      setAlerts(prev => [alert, ...prev].slice(0, 10));
      setIdsStatus('alert');
      setLogs(prev => [...prev, `IDS_ALERT: ${alert.message} captured by active heuristic.`]);
      setIsSimulating(false);

      // Trigger automatic lockdown if synced
      if (isDeviceSynced) {
        setLogs(prev => [...prev, "CRITICAL: Threat detected on synced endpoint. INITIATING SYSTEM LOCKDOWN!"]);
        simulateFaceCapture(); // Trigger face capture on threat
        setTimeout(() => setIsLockedDown(true), 1500);
      }
      
      setTimeout(() => setIdsStatus('active'), 8000);
    }, 2000);
  };

  const toggleFirewallRule = (id: string) => {
    setFirewallRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    const rule = firewallRules.find(r => r.id === id);
    setLogs(prev => [...prev, `FIREWALL: Rule ${rule?.value} ${!rule?.enabled ? 'enabled' : 'disabled'}`]);
  };

  const removeFirewallRule = (id: string, val: string) => {
    setFirewallRules(prev => prev.filter(r => r.id !== id));
    setLogs(prev => [...prev, `FIREWALL: Rule redacted -> ${val}`]);
    setSecurityScore(prev => Math.max(0, prev - 2));
  };

  const reportToGoogleHub = () => {
    setGoogleHubStatus('REPORTING');
    setLogs(prev => [...prev, "SYSTEM: Initiating uplink to Google Security Hub..."]);
    
    setTimeout(() => {
      setGoogleHubStatus('SECURED');
      setLogs(prev => [...prev, "GOOGLE_HUB: Status SECURED. Remote account switch blocked."]);
      setSecurityScore(prev => Math.min(100, prev + 15));
      
      const hubAlert: IntrusionAlert = {
        id: 'hub-' + Math.random().toString(36).substring(2, 7),
        timestamp: new Date().toLocaleTimeString(),
        severity: 'high',
        message: "ILLEGAL_FLASH: Post-flash account attempt reported to central repo.",
        source: "GOOGLE_UPSTREAM"
      };
      setAlerts(prev => [hubAlert, ...prev]);
    }, 2500);
  };

  const refreshVpnLatencies = () => {
    setIsPingingServers(true);
    setLogs(prev => [...prev, "VPN: Initiating latency sweep across all global exit nodes..."]);
    
    // Simulate ping for each server with random delays
    const pingPromises = vpnServers.map(server => {
      return new Promise<void>((resolve) => {
        const delay = Math.random() * 1500 + 500;
        setTimeout(() => {
          const newLatency = Math.floor(Math.random() * 150) + 20;
          setVpnServers(prev => prev.map(s => s.id === server.id ? { ...s, latency: newLatency } : s));
          resolve();
        }, delay);
      });
    });

    Promise.all(pingPromises).then(() => {
      setIsPingingServers(false);
      setLogs(prev => [...prev, "VPN: Latency optimization complete. Nodes sorted by proximity."]);
    });
  };

  const toggleVPN = (location?: string) => {
    if (vpnStatus === 'CONNECTED') {
      setVpnStatus('DISCONNECTED');
      setVpnLocation(null);
      setLogs(prev => [...prev, "VPN: Tunnel collapsed. Reverting to public endpoint."]);
      fetchIPData(); // Reset to real IP
      setSecurityScore(prev => Math.max(0, prev - 10));
    } else {
      setVpnStatus('CONNECTING');
      const target = location || vpnServers[0].name;
      setLogs(prev => [...prev, `VPN: Establishing encrypted bridge to ${target}...`]);
      
      setTimeout(() => {
        setVpnStatus('CONNECTED');
        setVpnLocation(target);
        setLogs(prev => [...prev, `VPN: Handshake successful. Identity MASKED via ${target}.`]);
        if (network) {
          setNetwork({
            ...network,
            ip: `185.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
            location: `${target} (Protected)`
          });
        }
        setSecurityScore(prev => Math.min(100, prev + 10));
      }, 2000);
    }
  };

  const exportFirewallRules = () => {
    const dataStr = JSON.stringify(firewallRules, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `bst_firewall_rules_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    setLogs(prev => [...prev, "FIREWALL: Configuration exported successfully."]);
  };

  const importFirewallRules = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedRules = JSON.parse(content);
        
        if (Array.isArray(importedRules)) {
          const validRules = importedRules.every(r => r.id && r.type && r.value);
          if (validRules) {
            setFirewallRules(importedRules);
            setLogs(prev => [...prev, `FIREWALL: ${importedRules.length} rules imported successfully.`]);
          } else {
            throw new Error("Invalid rule format");
          }
        }
      } catch (error) {
        setLogs(prev => [...prev, "ERROR: Failed to import firewall rules. Invalid JSON format."]);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const autoBlockIp = (ip: string) => {
    if (firewallRules.some(r => r.value === ip)) return;
    
    addFirewallRule(ip, 'IP');
    setLogs(prev => [...prev, `AUTO_SHIELD: Suspicious proxy ${ip} blocked for ${autoBlockDuration}m`]);
    
    // Simulate auto-removal
    setTimeout(() => {
      setFirewallRules(prev => prev.filter(r => r.value !== ip));
      setLogs(prev => [...prev, `AUTO_SHIELD: Temporary lease expired for ${ip}`]);
    }, autoBlockDuration * 60 * 1000);
  };

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;

    setIsConsulting(true);
    setLogs(prev => [...prev, `Inquiry: "${chatQuery.substring(0, 30)}..."`]);
    
    const advice = await getSecurityAdvice(chatQuery);
    setChatResponse(advice);
    setIsConsulting(false);
    setLogs(prev => [...prev, "Expert response processed."]);
  };

  const securityChecks: SecurityCheck[] = [
    { id: '1', label: 'Encryption Stature', status: 'secure', value: 'AES-256' },
    { id: '2', label: 'Identity Lock', status: 'warning', value: '2FA Recommended' },
    { id: '3', label: 'Hardware Registry', status: 'secure', value: imei === 'REDACTED' ? 'Secure' : 'Inspected' },
    { id: '4', label: 'Intrusion Scan', status: 'danger', value: '1 Suspicious' },
  ];

  return (
    <div className={`min-h-screen pb-20 bg-brand-bg text-brand-fg transition-colors duration-300 relative ${isLockedDown ? 'overflow-hidden' : ''}`}>
      <Header theme={theme} toggleTheme={toggleTheme} isLoggedIn={isLoggedIn} login={login} logout={logout} />
      
      {/* Lockdown Overlay */}
      <AnimatePresence>
        {isLockedDown && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div 
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(239,68,68,0.5)]"
            >
              <ShieldOff className="w-12 h-12 text-white" />
            </motion.div>
            <h1 className="text-4xl font-display font-bold text-red-500 mb-4 tracking-tighter uppercase italic">System Lockdown Active</h1>
            
            {capturedFaceUrl && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-8 relative"
              >
                <div className="absolute -inset-4 border border-red-500/50 rounded-lg animate-pulse" />
                <img 
                  src={capturedFaceUrl} 
                  alt="Intruder" 
                  className="w-48 h-48 rounded-lg object-cover border-2 border-red-500 grayscale hover:grayscale-0 transition-all cursor-crosshair"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2 bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">Captured</div>
                <div className="absolute bottom-2 left-2 bg-black/80 text-red-400 text-[8px] font-mono p-1 rounded border border-red-500/30">
                  PTRN_MTCH: 99.4% // INTRUDER_DETECTED
                </div>
              </motion.div>
            )}

            <p className="text-gray-400 font-mono text-sm max-w-md mb-8">
              CRITICAL_THREAT captured on synced ID <span className="text-red-400">[{userId}]</span>. 
              All browser functions, outbound tunnels, and hardware access suspended by AI Security protocols.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  setIsLockedDown(false);
                  setLogs(prev => [...prev, "SYSTEM: Emergency manual override successful. Monitoring resumed."]);
                }}
                className="px-8 py-3 bg-red-500/10 border border-red-500 text-red-500 font-bold uppercase rounded-lg hover:bg-red-500/20 transition-all text-xs"
              >
                Manual Override
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-white text-black font-bold uppercase rounded-lg hover:bg-gray-200 transition-all text-xs"
              >
                Hard Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Diagnostics */}
          <div className="lg:col-span-4 space-y-6">
            <SecurityCard title="Trust Index" icon={Zap} delay={0.1}>
              <div className="mt-4 flex items-end gap-3">
                <span className="text-6xl font-display font-bold leading-none glow-text">{securityScore}</span>
                <div className="mb-2 w-full">
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${securityScore}%` }}
                      className="h-full bg-brand-primary" 
                    />
                  </div>
                  <p className="text-[10px] font-mono uppercase mt-1 opacity-50">Score Confidence: 98.2%</p>
                </div>
              </div>
            </SecurityCard>

            <SecurityCard title="Device Sync Status" icon={Smartphone} delay={0.15}>
              <div className="mt-2 space-y-4">
                <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${isDeviceSynced ? 'bg-brand-primary/10 border-brand-primary/40' : 'bg-gray-900 border-brand-border/30'}`}>
                  <div className="flex items-center gap-3">
                    <Smartphone className={`w-5 h-5 ${isDeviceSynced ? 'text-brand-primary animate-pulse' : 'text-gray-500'}`} />
                    <div className="text-left">
                      <p className="text-[10px] font-bold uppercase">{isDeviceSynced ? 'Cell Phone Synced' : 'Ready to Connect'}</p>
                      <p className="text-[8px] font-mono opacity-40">SHARED_ID: {userId}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if (!isLoggedIn) {
                        setLogs(prev => [...prev, "AUTH_ERROR: Login required to sync mobile device."]);
                        return;
                      }
                      setIsDeviceSynced(!isDeviceSynced);
                      setLogs(prev => [...prev, isDeviceSynced ? "SYNC: Mobile disconnected." : "SYNC: Mobile device paired via shared UserID."]);
                    }}
                    className={`text-[8px] px-2 py-1 rounded border font-bold uppercase transition-all ${isDeviceSynced ? 'border-red-500/30 text-red-500' : 'border-brand-primary/30 text-brand-primary'}`}
                  >
                    {isDeviceSynced ? 'Unlink' : 'Link Device'}
                  </button>
                </div>
                {isDeviceSynced && (
                  <div className="bg-brand-primary/5 border border-brand-primary/20 p-2 rounded flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse" />
                    <span className="text-[8px] font-mono text-brand-primary">AI MONITORING SYNCED: THREAT_LOCKDOWN_ENABLED</span>
                  </div>
                )}
                {isCapturingFace && (
                  <div className="bg-blue-500/10 border border-blue-500/30 p-2 rounded flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Camera className="w-3 h-3 text-blue-400 animate-pulse" />
                      <span className="text-[8px] font-mono text-blue-400 uppercase">Remote_Cam_Active...</span>
                    </div>
                    <div className="flex gap-0.5">
                      <div className="w-1 h-3 bg-blue-500 animate-[bounce_1s_infinite]" />
                      <div className="w-1 h-3 bg-blue-500 animate-[bounce_1s_infinite_0.1s]" />
                      <div className="w-1 h-3 bg-blue-500 animate-[bounce_1s_infinite_0.2s]" />
                    </div>
                  </div>
                )}
                {capturedFaceUrl && !isLockedDown && (
                  <div className="mt-2 p-2 bg-black border border-brand-primary/20 rounded relative group">
                    <img 
                      src={capturedFaceUrl} 
                      alt="Last Capture" 
                      className="w-full h-24 object-cover rounded grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <Camera className="w-3 h-3 text-brand-primary" />
                      <span className="text-[8px] font-bold text-white bg-black/60 px-1 rounded uppercase">Last ID Capture</span>
                    </div>
                    <button 
                      onClick={() => setCapturedFaceUrl(null)}
                      className="absolute bottom-2 right-2 text-[8px] text-red-400 hover:text-red-500 font-bold uppercase transition-colors"
                    >
                      Purge
                    </button>
                  </div>
                )}
              </div>
            </SecurityCard>

            <SecurityCard title="Network Intelligence" icon={Globe} value="LIVE" delay={0.2}>
              <div className="mt-2 space-y-4 font-mono text-[10px]">
                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">USER_IDENTITY</span>
                  <span className={`font-bold ${isLoggedIn ? 'text-brand-primary' : 'text-yellow-500 opacity-60 italic'}`}>
                    {userId}
                  </span>
                </div>
                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">PRIVACY_SHIELD</span>
                  <span className={`font-bold ${vpnStatus === 'CONNECTED' ? 'text-brand-primary' : 'text-red-500 opacity-60'}`}>
                    {vpnStatus === 'CONNECTED' ? 'MASKED' : 'EXPOSED'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">IP_ADDR</span>
                  <span className="text-brand-primary">{network?.ip || 'SCANNING...'}</span>
                </div>
                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">LOCATION</span>
                  <span className="truncate ml-4">{network?.location || 'PENDING...'}</span>
                </div>
                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">IMEI_HWID</span>
                  <span className={imei === 'REDACTED' ? 'opacity-30 italic' : 'text-brand-primary'}>{imei}</span>
                </div>

                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">ENCRYPTION</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] px-1 py-0.5 rounded border border-brand-primary/20 bg-brand-primary/10 text-brand-primary font-bold`}>
                      AES-256-GCM
                    </span>
                    <div className="flex gap-0.5">
                      <div className="w-1 h-3 bg-brand-primary rounded-full" />
                      <div className="w-1 h-3 bg-brand-primary rounded-full" />
                      <div className="w-1 h-3 bg-brand-primary rounded-full animate-pulse" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between border-b border-brand-border/30 pb-2">
                  <span className="opacity-50">PROTO_GUARD</span>
                  <span className="text-brand-primary">TLS v1.3 // WSS</span>
                </div>

                {/* Scan Speed Control */}
                <div className="flex items-center justify-between py-1 px-1 bg-black/20 rounded border border-brand-border/10">
                   <span className="text-[8px] opacity-40 uppercase font-bold">Audit_Velocity</span>
                   <div className="flex items-center gap-2">
                     <input 
                       type="range"
                       min="100"
                       max="2000"
                       step="100"
                       value={portScanDuration}
                       onChange={(e) => setPortScanDuration(parseInt(e.target.value))}
                       className="w-16 h-0.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                     />
                     <input 
                        type="number"
                        value={portScanDuration}
                        onChange={(e) => setPortScanDuration(Math.max(100, parseInt(e.target.value) || 100))}
                        className="bg-transparent border-0 text-brand-primary text-[9px] w-8 outline-none text-right font-mono"
                     />
                     <span className="text-[8px] opacity-30">ms</span>
                   </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={startTracking}
                    disabled={isTracking}
                    className="flex-1 mt-2 py-2 border border-brand-primary/20 rounded flex items-center justify-center gap-2 hover:bg-brand-primary/10 transition-colors text-brand-primary uppercase text-[8px] font-bold tracking-[0.2em]"
                  >
                    <Radar className={`w-3 h-3 ${isTracking ? 'animate-spin' : ''}`} />
                    {isTracking ? 'POLING GPS...' : 'SYNC ORIGIN'}
                  </button>
                  <button 
                    onClick={scanHardware}
                    disabled={isScanningHardware}
                    className="flex-1 mt-2 py-2 border border-blue-500/20 rounded flex items-center justify-center gap-2 hover:bg-blue-500/10 transition-colors text-blue-400 uppercase text-[8px] font-bold tracking-[0.2em]"
                  >
                    <Fingerprint className={`w-3 h-3 ${isScanningHardware ? 'animate-pulse' : ''}`} />
                    {isScanningHardware ? 'PROBING HW...' : 'SCAN ID'}
                  </button>
                  <button 
                    onClick={performQuickScan}
                    disabled={isScanningPorts}
                    className="flex-1 mt-2 py-2 border border-brand-primary/20 rounded flex items-center justify-center gap-2 hover:bg-brand-primary/10 transition-colors text-brand-primary uppercase text-[8px] font-bold tracking-[0.2em]"
                  >
                    <Search className={`w-3 h-3 ${isScanningPorts ? 'animate-spin' : ''}`} />
                    {isScanningPorts ? 'AUDITING...' : 'QUICK SCAN'}
                  </button>
                </div>

                {openPorts.length > 0 && (
                  <div className="p-2 bg-brand-primary/5 border border-brand-primary/10 rounded flex flex-wrap gap-2">
                    {openPorts.map(p => (
                      <span key={p.port} className="text-[7px] font-bold text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded border border-brand-primary/20">
                        {p.service}:{p.port}
                      </span>
                    ))}
                  </div>
                )}
                
                {/* Traffic Graph */}
                <div className="h-24 w-full -mx-2 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={traffic}>
                      <defs>
                        <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00FF00" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#00FF00" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area 
                        type="monotone" 
                        dataKey="incoming" 
                        stroke="#00FF00" 
                        fillOpacity={1} 
                        fill="url(#colorInc)" 
                        strokeWidth={1}
                        isAnimationActive={false}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="outgoing" 
                        stroke="#008800" 
                        fillOpacity={0} 
                        strokeDasharray="2 2"
                        strokeWidth={1}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex gap-4 text-[9px] opacity-60">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                    IN: {traffic[traffic.length - 1]?.incoming}Kb/s
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary/40" />
                    OUT: {traffic[traffic.length - 1]?.outgoing}Kb/s
                  </div>
                </div>

                {/* Connections List */}
                <div className="pt-2 border-t border-brand-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-brand-primary lowercase">
                      <Activity className="w-3 h-3" />
                      Active_Links
                    </span>
                    <span className="text-[9px] opacity-40 animate-pulse">MONITORING</span>
                  </div>
                  
                  <div className="space-y-1 max-h-32 overflow-y-auto mb-3 pr-1">
                    {activeConnections.map(conn => (
                      <div key={conn.id} className="flex items-center justify-between bg-gray-900/50 p-1.5 rounded border border-brand-border/30 text-[9px] group">
                        <div className="flex items-center gap-2">
                          <span className={`${conn.status === 'suspect' ? 'text-red-400' : 'text-brand-primary'}`}>
                            {conn.status === 'suspect' ? '!!' : '>>'}
                          </span>
                          <span className="opacity-70">{conn.ip}:{conn.port}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="opacity-30 group-hover:opacity-0 transition-opacity">{conn.protocol}</span>
                          <button 
                            onClick={() => addFirewallRule(conn.ip, 'IP')}
                            className="absolute right-2 opacity-0 group-hover:opacity-100 bg-red-500/20 text-red-500 border border-red-500/30 px-1 rounded hover:bg-red-500/40 transition-all cursor-pointer font-bold"
                          >
                            BLOCK
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* IDS Section */}
                <div className="pt-2 border-t border-brand-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-brand-primary lowercase">
                      <Radar className={`w-3 h-3 ${idsStatus === 'alert' ? 'text-red-500 animate-ping' : ''}`} />
                      Intrusion_Detection
                    </span>
                    <span className={`text-[9px] font-bold ${idsStatus === 'alert' ? 'text-red-500' : 'text-brand-primary opacity-40'}`}>
                      {idsStatus.toUpperCase()}
                    </span>
                  </div>

                  {/* Threat Simulator Controls */}
                  <div className="flex gap-2 mb-3">
                    <button 
                      onClick={() => simulateThreat('PORT_SCAN')}
                      disabled={isSimulating}
                      className="flex-1 bg-gray-900 border border-brand-border/30 rounded py-1.5 text-[8px] hover:bg-brand-primary/10 transition-colors disabled:opacity-30 flex items-center justify-center gap-1"
                    >
                      <Crosshair className="w-2 h-2" /> SCAN_STRESS
                    </button>
                    <button 
                      onClick={() => simulateThreat('BRUTE_FORCE')}
                      disabled={isSimulating}
                      className="flex-1 bg-gray-900 border border-brand-border/30 rounded py-1.5 text-[8px] hover:bg-brand-primary/10 transition-colors disabled:opacity-30 flex items-center justify-center gap-1"
                    >
                      <Zap className="w-2 h-2" /> BRUTE_STRESS
                    </button>
                  </div>

                  {/* Custom Watch Patterns */}
                  <div className="mb-3 space-y-2">
                    <span className="text-[8px] text-brand-primary/60 font-bold uppercase tracking-wider block">Watch_Keywords_Engine</span>
                    <div className="flex gap-1">
                      <input 
                        type="text"
                        placeholder="PATTERN..."
                        value={newPattern}
                        onChange={(e) => setNewPattern(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newPattern.trim()) {
                            const id = Math.random().toString(36).substring(7);
                            setCustomPatterns(prev => [...prev, { id, pattern: newPattern.trim(), severity: newPatternSeverity }]);
                            setNewPattern('');
                            setLogs(prev => [...prev, `IDS: Alert pattern [${newPatternSeverity}] registered -> ${newPattern.trim()}`]);
                          }
                        }}
                        className="flex-1 bg-black/40 border border-brand-border/30 rounded px-2 py-1 text-[8px] outline-none"
                      />
                      <select
                        value={newPatternSeverity}
                        onChange={(e) => setNewPatternSeverity(e.target.value as any)}
                        className="bg-black/40 border border-brand-border/30 rounded px-1 py-1 text-[8px] outline-none text-brand-primary focus:border-brand-primary/50 transition-all font-mono"
                      >
                        <option value="low">LOW</option>
                        <option value="medium">MED</option>
                        <option value="high">HIGH</option>
                        <option value="critical">CRIT</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {customPatterns.map(p => (
                        <span 
                          key={p.id} 
                          onClick={() => setCustomPatterns(prev => prev.filter(x => x.id !== p.id))}
                          className={`text-[7px] border px-1.5 py-0.5 rounded cursor-pointer transition-all font-mono flex items-center gap-1 hover:brightness-125 ${
                            p.severity === 'critical' ? 'bg-red-500/20 border-red-500 text-red-500' :
                            p.severity === 'high' ? 'bg-orange-500/20 border-orange-500 text-orange-500' :
                            p.severity === 'medium' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' :
                            'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                          }`}
                          title={`Click to remove ${p.severity} pattern`}
                        >
                          {p.pattern}
                          <span className="opacity-40 text-[6px]">[{p.severity.charAt(0).toUpperCase()}]</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1 mb-2">
                    {alerts.length > 0 ? alerts.map(alert => (
                      <div key={alert.id} className={`bg-red-500/5 border p-2 rounded text-[8px] space-y-1 ${alert.severity === 'critical' ? 'border-red-600 border-2' : 'border-red-500/20'}`}>
                        <div className="flex justify-between font-bold">
                          <span className={
                            alert.severity === 'critical' ? 'text-red-600 font-black animate-pulse' :
                            alert.severity === 'high' ? 'text-red-500' : 
                            'text-yellow-500'
                          }>
                            [{alert.severity.toUpperCase()}]
                          </span>
                          <span className="opacity-40">{alert.timestamp}</span>
                        </div>
                        <p className="opacity-80 italic">{alert.message}</p>
                        <p className="text-brand-primary/60 uppercase">SOURCE: {alert.source}</p>
                      </div>
                    )) : (
                      <div className="text-[9px] opacity-20 italic text-center py-2">No intrusion events detected.</div>
                    )}
                  </div>
                </div>
                
                <div className="pt-2 border-t border-brand-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1.5 text-brand-primary lowercase">
                            <Lock className="w-3 h-3" />
                            Firewall_Core
                          </span>
                          <div className="flex items-center gap-1 ml-2">
                             <button 
                               onClick={exportFirewallRules}
                               className="p-1 hover:bg-brand-primary/10 rounded transition-colors text-brand-primary/60 hover:text-brand-primary"
                               title="Export Rules"
                             >
                               <Download className="w-2.5 h-2.5" />
                             </button>
                             <label className="p-1 hover:bg-brand-primary/10 rounded transition-colors text-brand-primary/60 hover:text-brand-primary cursor-pointer" title="Import Rules">
                               <Upload className="w-2.5 h-2.5" />
                               <input 
                                 type="file" 
                                 accept=".json" 
                                 onChange={importFirewallRules} 
                                 className="hidden" 
                               />
                             </label>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          <div className={`flex items-center gap-1 border-b transition-all ${firewallSearch ? 'border-brand-primary/50' : 'border-brand-border/30'}`}>
                            <Search className={`w-2.5 h-2.5 ${firewallSearch ? 'text-brand-primary' : 'opacity-30'}`} />
                            <input 
                              type="text" 
                              placeholder="FILTER..."
                              value={firewallSearch}
                              onChange={(e) => setFirewallSearch(e.target.value)}
                              className="bg-transparent border-0 outline-none text-[8px] w-12 focus:w-20 transition-all lowercase"
                            />
                          </div>
                          <select 
                            value={selectedGroup}
                            onChange={(e) => setSelectedGroup(e.target.value)}
                            className={`bg-transparent text-[8px] outline-none cursor-pointer rounded px-1 ${selectedGroup !== 'ALL' ? 'text-brand-primary font-bold' : 'opacity-40 hover:opacity-100'}`}
                          >
                            <option value="ALL">GRP:ALL</option>
                            {Array.from(new Set(firewallRules.map(r => r.group))).map(group => (
                              <option key={group || 'all'} value={group || 'ALL'}>{((group as string) || 'ALL').toUpperCase()}</option>
                            ))}
                          </select>
                          <select 
                            value={firewallProtocolFilter}
                            onChange={(e) => setFirewallProtocolFilter(e.target.value as any)}
                            className={`bg-transparent text-[8px] outline-none cursor-pointer rounded px-1 ${firewallProtocolFilter !== 'ALL' ? 'text-brand-primary font-bold' : 'opacity-40 hover:opacity-100'}`}
                          >
                            <option value="ALL">PROT:ALL</option>
                            <option value="TCP">TCP</option>
                            <option value="UDP">UDP</option>
                          </select>
                          <select 
                            value={firewallStatusFilter}
                            onChange={(e) => setFirewallStatusFilter(e.target.value as any)}
                            className={`bg-transparent text-[8px] outline-none cursor-pointer rounded px-1 ${firewallStatusFilter !== 'ALL' ? 'text-brand-primary font-bold' : 'opacity-40 hover:opacity-100'}`}
                          >
                            <option value="ALL">STAT:ALL</option>
                            <option value="ENABLED">ON</option>
                            <option value="DISABLED">OFF</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1 max-h-28 overflow-y-auto mb-3 pr-1">
                    {firewallRules
                      .filter(r => r.value.toLowerCase().includes(firewallSearch.toLowerCase()))
                      .filter(r => selectedGroup === 'ALL' || r.group === selectedGroup)
                      .filter(r => firewallProtocolFilter === 'ALL' || r.protocol === firewallProtocolFilter)
                      .filter(r => {
                        if (firewallStatusFilter === 'ALL') return true;
                        if (firewallStatusFilter === 'ENABLED') return r.enabled;
                        if (firewallStatusFilter === 'DISABLED') return !r.enabled;
                        return true;
                      })
                      .map(rule => (
                      <div key={rule.id} className={`flex items-center justify-between bg-gray-900/50 p-1.5 rounded border border-brand-border/30 group ${!rule.enabled ? 'opacity-40' : ''}`}>
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={rule.enabled} 
                            onChange={() => toggleFirewallRule(rule.id)}
                            className="w-2.5 h-2.5 accent-brand-primary rounded-sm cursor-pointer"
                          />
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1">
                              <span className={`px-1 rounded-[2px] text-[7px] font-bold ${rule.type === 'IP' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                {rule.type}
                              </span>
                              <span className="text-[7px] opacity-40 font-bold">{rule.protocol}</span>
                              <span className="text-[7px] text-brand-primary/40">[{rule.group}]</span>
                            </div>
                            <span className={`truncate max-w-[100px] leading-tight ${rule.enabled ? 'text-brand-primary' : 'text-gray-400'}`}>{rule.value}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeFirewallRule(rule.id, rule.value)}
                          className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all cursor-pointer"
                        >
                          <AlertTriangle className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                <div className="space-y-1 bg-black/40 p-2 rounded border border-brand-border/30">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-[8px] text-brand-primary/60 font-bold uppercase tracking-wider">Auto_Shield_Timer</span>
                    <div className="flex items-center gap-2">
                      <input 
                        type="range" 
                        min="1" 
                        max="120" 
                        value={autoBlockDuration}
                        onChange={(e) => setAutoBlockDuration(parseInt(e.target.value))}
                        className="w-12 h-0.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                      />
                      <div className="flex items-center">
                        <input 
                          type="number" 
                          min="1" 
                          max="1440" 
                          value={autoBlockDuration}
                          onChange={(e) => setAutoBlockDuration(Math.max(1, parseInt(e.target.value) || 1))}
                          className="bg-transparent border-0 text-brand-primary text-[9px] w-6 outline-none text-right font-mono"
                        />
                        <span className="text-[9px] font-mono text-brand-primary/50 ml-0.5">m</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <select 
                      value={newRuleType}
                      onChange={(e) => setNewRuleType(e.target.value as 'IP' | 'PORT')}
                      className="bg-gray-900 border border-brand-border/50 rounded px-1 outline-none text-brand-primary text-[8px] w-12"
                    >
                      <option value="IP">IP</option>
                      <option value="PORT">PORT</option>
                    </select>
                    <select 
                      value={newRuleProtocol}
                      onChange={(e) => setNewRuleProtocol(e.target.value as any)}
                      className="bg-gray-900 border border-brand-border/50 rounded px-1 outline-none text-brand-primary text-[8px] w-14"
                    >
                      <option value="ALL">ALL</option>
                      <option value="TCP">TCP</option>
                      <option value="UDP">UDP</option>
                    </select>
                    <input 
                      type="text"
                      className="flex-1 bg-gray-900 border border-brand-border/50 rounded px-2 py-1 outline-none placeholder:opacity-20 text-[9px]"
                      placeholder={newRuleType === 'IP' ? "0.0.0.0" : "80"}
                      value={newRuleValue}
                      onChange={(e) => setNewRuleValue(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-1">
                    <input 
                      type="text"
                      className="flex-1 bg-gray-900 border border-brand-border/50 rounded px-2 py-1 outline-none placeholder:opacity-20 text-[8px]"
                      placeholder="GROUP (e.g. Services)"
                      value={newRuleGroup}
                      onChange={(e) => setNewRuleGroup(e.target.value)}
                    />
                    <button 
                      onClick={() => addFirewallRule()}
                      className="bg-brand-primary/10 border border-brand-primary/30 text-brand-primary px-3 rounded hover:bg-brand-primary/20 transition-colors text-[9px] font-bold"
                    >
                      DEPLOY
                    </button>
                  </div>
                </div>
                </div>

                <button 
                  onClick={startTracking}
                  disabled={isTracking}
                  className="w-full mt-2 py-2 border border-brand-primary/20 rounded flex items-center justify-center gap-2 hover:bg-brand-primary/10 transition-colors text-brand-primary uppercase text-[8px] font-bold tracking-[0.2em]"
                >
                  <Radar className={`w-3 h-3 ${isTracking ? 'animate-spin' : ''}`} />
                  {isTracking ? 'POLING GPS...' : 'SYNC ORIGIN'}
                </button>
              </div>
            </SecurityCard>

            <Terminal logs={logs} />
            
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex gap-3 transition-colors hover:bg-red-500/20"
            >
              <AlertTriangle className="text-red-500 w-5 h-5 shrink-0" />
              <div className="flex-1">
                <h4 className="text-sm font-bold text-red-500 uppercase italic">Threat Alert</h4>
                <p className="text-xs opacity-80 leading-relaxed mt-1">
                  Unauthorized login attempt blocked from <span className="font-mono text-red-400">45.22.10.x</span>. 
                </p>
                <div className="mt-3 p-3 bg-black/40 rounded border border-red-500/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-red-400">GOOGLE_HUB_SYNC</span>
                    <span className={`text-[8px] px-1 rounded ${googleHubStatus === 'SECURED' ? 'bg-brand-primary/20 text-brand-primary' : 'bg-red-500/20 text-red-400'}`}>
                      {googleHubStatus}
                    </span>
                  </div>
                  {googleHubStatus !== 'SECURED' ? (
                    <button 
                      onClick={reportToGoogleHub}
                      disabled={googleHubStatus === 'REPORTING'}
                      className="w-full py-1.5 bg-red-500 text-white text-[9px] font-bold uppercase rounded hover:bg-red-600 disabled:opacity-50 transition-colors"
                    >
                      {googleHubStatus === 'REPORTING' ? 'Uplinking...' : 'Report Lost Device Entry'}
                    </button>
                  ) : (
                    <p className="text-[9px] opacity-60 italic text-brand-primary">Device integrity reported to Google Infrastructure.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Center/Right Column: Main Interface */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* VPN Tunnel Card */}
            <SecurityCard title="VPN Privacy Tunnel" icon={ShieldCheck} delay={0.1}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 mb-1 px-1">
                  <Search className="w-3.5 h-3.5 text-brand-primary/40" />
                  <input 
                    type="text" 
                    placeholder="SEARCH TUNNEL NODES (e.g. Zurich, Iceland)..."
                    value={vpnSearch}
                    onChange={(e) => setVpnSearch(e.target.value)}
                    className="bg-transparent border-b border-brand-border/20 outline-none text-[10px] w-full py-1 focus:border-brand-primary/50 transition-all placeholder:text-gray-700"
                  />
                  <button 
                    onClick={refreshVpnLatencies}
                    disabled={isPingingServers}
                    className="flex items-center gap-1.5 px-2 py-1 bg-brand-primary/10 border border-brand-primary/30 rounded text-[9px] font-bold text-brand-primary hover:bg-brand-primary/20 transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    <Activity className={`w-3 h-3 ${isPingingServers ? 'animate-pulse' : ''}`} />
                    {isPingingServers ? 'PINGING...' : 'PING ALL'}
                  </button>
                </div>
                <div className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  vpnStatus === 'CONNECTED' 
                    ? 'bg-brand-primary/5 border-brand-primary/40' 
                    : 'bg-gray-900 border-brand-border'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      vpnStatus === 'CONNECTED' ? 'bg-brand-primary/20 text-brand-primary' : 'bg-gray-800 text-gray-500'
                    }`}>
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-tight">
                        {vpnStatus === 'CONNECTED' ? vpnLocation : vpnStatus === 'CONNECTING' ? 'Securing Link...' : 'Disconnected'}
                      </p>
                      <p className="text-[10px] font-mono opacity-40">
                        {vpnStatus === 'CONNECTED' ? 'ENCRYPTED_TUNNEL_ACTIVE' : 'READY_TO_BOOT'}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleVPN()}
                    disabled={vpnStatus === 'CONNECTING'}
                    className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                      vpnStatus === 'CONNECTED' 
                        ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' 
                        : 'bg-brand-primary text-black hover:brightness-110 disabled:opacity-50'
                    }`}
                  >
                    {vpnStatus === 'CONNECTING' ? 'Linking...' : vpnStatus === 'CONNECTED' ? 'Disconnect' : 'Secure ID'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  {vpnServers
                    .filter(s => 
                      s.name.toLowerCase().includes(vpnSearch.toLowerCase()) || 
                      s.country.toLowerCase().includes(vpnSearch.toLowerCase())
                    )
                    .sort((a, b) => a.latency - b.latency)
                    .map(server => (
                    <button 
                      key={server.id}
                      onClick={() => toggleVPN(server.name)}
                      disabled={vpnStatus !== 'DISCONNECTED' && vpnLocation !== server.name}
                      className={`p-3 rounded-lg border flex items-center justify-between transition-all group relative overflow-hidden ${
                        vpnLocation === server.name 
                          ? 'bg-brand-primary/10 border-brand-primary' 
                          : 'bg-gray-900/50 border-brand-border/30 hover:border-brand-primary/40 disabled:opacity-40'
                      }`}
                    >
                      {vpnLocation === server.name && (
                        <motion.div 
                          layoutId="active-vpn"
                          className="absolute inset-0 bg-brand-primary/5 pointer-events-none"
                        />
                      )}
                      <div className="flex items-center gap-3 relative z-10">
                        <div className={`p-1.5 rounded-md ${vpnLocation === server.name ? 'bg-brand-primary text-black' : 'bg-gray-800 text-gray-400 group-hover:text-brand-primary'}`}>
                          <Globe className="w-3.5 h-3.5" />
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] font-bold tracking-tight">{server.name}</p>
                          <span className="text-[8px] font-mono opacity-50 uppercase">{server.country} // NODE_{(server.id as string).toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 relative z-10">
                        <div className="text-right">
                          <p className={`text-[9px] font-mono ${server.latency < 50 ? 'text-brand-primary' : server.latency < 90 ? 'text-yellow-500' : 'text-orange-500'}`}>
                            {server.latency}ms
                          </p>
                          <div className="flex gap-0.5 mt-0.5">
                            <div className="w-1 h-2 bg-brand-primary rounded-full" />
                            <div className={`w-1 h-2 rounded-full ${server.latency < 90 ? 'bg-brand-primary' : 'bg-gray-800'}`} />
                            <div className={`w-1 h-2 rounded-full ${server.latency < 50 ? 'bg-brand-primary' : 'bg-gray-800'}`} />
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </SecurityCard>

            {/* AI Biometric Guard Card */}
            <SecurityCard title="AI Biometric Guard" icon={Eye} delay={0.15}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-brand-border/40 group">
                  {isBioMonitorActive ? (
                    <>
                      <video 
                        ref={videoRef}
                        autoPlay 
                        playsInline 
                        muted 
                        className={`w-full h-full object-cover grayscale brightness-125 contrast-125 ${bioScannerStatus === 'INTRUDER' ? 'animate-[pulse_0.4s_infinite] border-8 border-red-500 brightness-150 grayscale-0' : ''}`}
                      />
                      {/* Scanner HUD Overlay */}
                      <div className="absolute inset-0 pointer-events-none">
                        {bioScannerStatus === 'INTRUDER' && (
                          <div className="absolute inset-0 bg-red-600/20 animate-pulse z-30" />
                        )}
                        <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-brand-primary/60" />
                        <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-brand-primary/60" />
                        <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-brand-primary/60" />
                        <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-brand-primary/60" />
                        
                        {/* Moving Scan Line */}
                        <motion.div 
                          animate={{ top: ['10%', '90%'] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-0.5 bg-brand-primary/30 shadow-[0_0_10px_rgba(34,211,238,0.5)] z-20"
                        />
                        
                        {/* Target Box */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-brand-primary/20 flex items-center justify-center">
                          <div className="w-1 h-1 bg-brand-primary rounded-full animate-ping" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-gray-900 to-black">
                      <Eye className="w-10 h-10 text-gray-700 mb-2" />
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.2em]">Bio_Monitor_Offline</p>
                      <button 
                        onClick={toggleBioMonitor}
                        className="mt-4 px-4 py-2 bg-brand-primary text-black text-[10px] font-bold uppercase rounded hover:brightness-110 transition-all"
                      >
                        Activate Face ID Monitor
                      </button>
                    </div>
                  )}
                </div>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-gray-500 uppercase">Registered_Profile</span>
                        <div className="w-8 h-8 rounded-full border border-brand-primary/40 p-0.5 overflow-hidden">
                           <img 
                             src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`} 
                             alt="User" 
                             className="w-full h-full object-cover"
                           />
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-brand-border/20 pt-2">
                        <span className="text-[10px] font-mono text-gray-500">SYSTEM_STATUS</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                          bioScannerStatus === 'INTRUDER' ? 'bg-red-500/20 border-red-500 text-red-500' :
                          bioScannerStatus === 'MATCH_FOUND' ? 'bg-brand-primary/20 border-brand-primary text-brand-primary' :
                          bioScannerStatus === 'SCANNING' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500 animate-pulse' :
                          'bg-gray-800 border-gray-700 text-gray-500'
                        }`}>
                          {bioScannerStatus}
                        </span>
                      </div>

                      <div className="p-3 bg-black/40 rounded border border-brand-border/30 font-mono text-[9px] space-y-2">
                         <div className="flex justify-between">
                            <span className="opacity-40">AI_CONFIDENCE</span>
                            <span className="text-brand-primary">
                              {isBioMonitorActive ? (
                                bioScannerStatus === 'MATCH_FOUND' ? '99.8%' : 
                                bioScannerStatus === 'INTRUDER' ? '0.2%' : 
                                'ANALYZING...'
                              ) : 'N/A'}
                            </span>
                         </div>
                         <div className="flex justify-between">
                            <span className="opacity-40">TARGET_ID</span>
                            <span className="text-brand-primary truncate ml-4 max-w-[100px]">{userId}</span>
                         </div>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-brand-border/30">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                          <Activity className="w-3 h-3" />
                          Access_Auth_Log
                        </div>
                        <span className="text-[9px] font-mono opacity-40">COUNT: {matchHistory.length.toString().padStart(2, '0')}</span>
                      </div>
                      <div className="max-h-[120px] overflow-y-auto space-y-1.5 pr-2 custom-scrollbar bg-black/40 rounded-lg p-2 border border-brand-border/20">
                        {matchHistory.length > 0 ? (
                          matchHistory.map((entry, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex justify-between items-center bg-brand-primary/5 p-2 rounded border border-brand-primary/10 hover:bg-brand-primary/10 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-2.5 h-2.5 text-brand-primary" />
                                <span className="text-[9px] font-mono text-gray-300 truncate max-w-[90px]">{entry.userId}</span>
                              </div>
                              <div className="flex flex-col items-end">
                                <span className="text-[8px] font-mono text-brand-primary/70">{entry.timestamp}</span>
                                <span className="text-[7px] font-mono text-gray-600 uppercase">IDENT_VERIFIED</span>
                              </div>
                            </motion.div>
                          ))
                        ) : (
                          <div className="flex flex-col items-center justify-center py-4 opacity-30">
                            <Shield className="w-6 h-6 mb-1" />
                            <span className="text-[8px] font-mono uppercase">Waiting_For_Auth_Signals...</span>
                          </div>
                        )}
                      </div>
                    </div>

                  <div className="space-y-2">
                    {isBioMonitorActive && (
                      <>
                        <button 
                          onClick={runBioAnalysis}
                          disabled={bioScannerStatus === 'SCANNING'}
                          className="w-full py-2 bg-brand-primary text-black text-[10px] font-bold uppercase rounded hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          {bioScannerStatus === 'SCANNING' ? 'Analyzing...' : 'Scan & Identify'}
                        </button>
                        <button 
                          onClick={toggleBioMonitor}
                          className="w-full py-2 bg-gray-800 text-gray-400 text-[10px] font-bold uppercase rounded hover:bg-gray-700 transition-all"
                        >
                          Suspend Monitoring
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </SecurityCard>

            {/* Status Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {securityChecks.map((check) => (
                <motion.div 
                  key={check.id}
                  whileHover={{ y: -2 }}
                  className="bg-brand-card border border-brand-border p-3 rounded-lg flex flex-col"
                >
                  <p className="text-[10px] font-mono uppercase opacity-40 mb-1">{check.label}</p>
                  <div className="flex items-center gap-2 mt-auto">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      check.status === 'secure' ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 
                      check.status === 'warning' ? 'bg-yellow-500 shadow-[0_0_5px_#eab308]' : 'bg-red-500 shadow-[0_0_5px_#ef4444]'
                    }`} />
                    <span className="text-xs font-bold uppercase truncate">{check.value}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Satellite / Location Visualizer Section (Map Placeholder) */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 lg:p-8 relative overflow-hidden group">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle_at_center,_var(--color-brand-primary)_0%,_transparent_70%)] animate-pulse" />
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold italic tracking-tight uppercase glow-text">Location Matrix</h2>
                  <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-widest">Global Positioning & Privacy Shield</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-900 border border-brand-border rounded-md">
                    <Wifi className="w-3 h-3 text-brand-primary" />
                    <span className="text-[10px] font-mono text-gray-400">Signal: 94dbm</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-900 border border-brand-border rounded-md">
                    <HardDrive className="w-3 h-3 text-brand-primary" />
                    <span className="text-[10px] font-mono text-gray-400">Uptime: 104h</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative aspect-video bg-black border border-brand-border rounded-xl overflow-hidden group/map flex items-center justify-center">
                  {/* Visual Map Representation */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <div className="h-full w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
                  </div>
                  
                  {network?.coords ? (
                    <div className="relative z-10 text-center p-6">
                      <div className="w-16 h-16 bg-brand-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-primary relative">
                        <div className="absolute inset-0 bg-brand-primary/40 rounded-full animate-ping opacity-20" />
                        <MapPin className="text-brand-primary w-8 h-8" />
                      </div>
                      <div className="font-mono text-[11px] space-y-1">
                        <p className="text-brand-primary font-bold">TARGET ACQUIRED</p>
                        <p className="text-gray-400">LAT: {network.coords.lat}</p>
                        <p className="text-gray-400">LNG: {network.coords.lng}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center opacity-40">
                      <Radar className="w-12 h-12 mx-auto mb-2 text-brand-primary animate-pulse" />
                      <p className="text-xs uppercase font-mono">Satellite Offline</p>
                      <button onClick={startTracking} className="mt-4 text-[10px] border border-brand-border px-3 py-1 hover:border-brand-primary transition-colors uppercase">Enable Tracker</button>
                    </div>
                  )}
                  
                  {/* Decorative Scanlines */}
                  <div className="absolute bottom-4 left-4 h-12 w-32 border-l border-b border-brand-primary/30" />
                  <div className="absolute top-4 right-4 h-12 w-32 border-r border-t border-brand-primary/30" />
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-gray-900/50 border border-brand-border rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Fingerprint className="w-4 h-4 text-brand-primary" />
                      <h4 className="text-xs font-bold uppercase italic">Hardware Signature</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed mb-3">
                      Your IMEI and Serial Number are unique identifiers. Flashing a device usually doesn't change these, making them effective for tracking stolen hardware.
                    </p>
                    <div className="space-y-2">
                       <div className="flex justify-between text-[10px] font-mono border-b border-brand-border/30 pb-1">
                        <span className="opacity-40">MEID/IMEI</span>
                        <span className="text-brand-primary opacity-20 select-none">Unavailable via WebAPI</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="opacity-40">HW_REV</span>
                        <span>0x034b2</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-xl flex items-start gap-4">
                    <Info className="w-5 h-5 text-brand-primary mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold uppercase italic text-brand-primary">Recovery Tip</h4>
                      <p className="text-[11px] text-gray-400 leading-tight mt-1">
                        If your phone is stolen and flashed, your Google Drive / iCloud "Find My" service can often still track the device via IMEI or Serial once it connects to any network.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Advisor Section */}
            <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <TerminalIcon className="w-64 h-64 text-brand-primary" />
              </div>
              
              <div className="p-8 relative z-10">
                <div className="max-w-2xl">
                  <h2 className="text-3xl font-bold tracking-tight mb-2 italic glow-text uppercase">Privacy Advisor</h2>
                  <p className="text-gray-400 leading-relaxed">
                    Consult our expert Gemini intelligence on tracking prevention, encryption, and post-flash security measures.
                  </p>
                  
                  <form onSubmit={handleConsult} className="mt-8 relative">
                    <input 
                      type="text"
                      className="w-full bg-brand-bg border border-brand-border rounded-xl py-4 pl-12 pr-4 text-sm focus:border-brand-primary outline-none transition-all placeholder:opacity-30"
                      placeholder="Ask away: How do I stop IMEI tracking?"
                      value={chatQuery}
                      onChange={(e) => setChatQuery(e.target.value)}
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-30" />
                    <button 
                      type="submit"
                      disabled={isConsulting}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-primary text-black px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-tight hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-2"
                    >
                      {isConsulting ? (
                        <>
                          <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                          Consulting
                        </>
                      ) : (
                        <>
                          Request
                          <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {chatResponse && !isConsulting && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="border-t border-brand-border bg-gray-900/40 p-8"
                  >
                    <div className="flex gap-4 mb-6">
                      <div className="w-8 h-8 bg-brand-primary/20 rounded-lg flex items-center justify-center shrink-0 border border-brand-primary/30">
                        <Cpu className="text-brand-primary w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-brand-primary tracking-widest mb-1">Expert Analysis</h4>
                        <p className="text-[10px] opacity-40 font-mono">SIG: STNL-01-SECURE</p>
                      </div>
                    </div>
                    
                    <div className="prose prose-invert prose-brand prose-sm max-w-none">
                      <div className="bg-brand-bg/50 border border-brand-border rounded-xl p-6 font-sans text-sm leading-relaxed text-gray-300 space-y-4">
                        {chatResponse.split('\n').map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="px-3 py-1.5 bg-brand-primary/10 border border-brand-primary/20 rounded flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-brand-primary" />
                        <span className="text-[10px] font-mono uppercase tracking-wider text-brand-primary">Verified Strategy</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </main>

      {/* Floating Meta Dock */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-brand-card/80 backdrop-blur-xl border border-brand-border px-6 py-3 rounded-full flex items-center gap-8 shadow-2xl z-50 transition-colors"
      >
        <div className="flex flex-col items-center gap-1 opacity-100 ring-1 ring-brand-primary/20 rounded-lg p-1 cursor-default">
          <Shield className="w-5 h-5 text-brand-primary" />
          <span className="text-[9px] font-mono uppercase text-brand-primary">Shield</span>
        </div>
        <div onClick={startTracking} className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
          <Radar className={`w-5 h-5 group-hover:text-brand-primary ${isTracking ? 'animate-spin text-brand-primary' : ''}`} />
          <span className="text-[9px] font-mono uppercase group-hover:text-brand-primary">Map</span>
        </div>
        <div className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
          <EyeOff className="w-5 h-5 group-hover:text-brand-primary" />
          <span className="text-[9px] font-mono uppercase group-hover:text-brand-primary">Stealth</span>
        </div>
        <button onClick={toggleTheme} className="flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group">
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 group-hover:text-brand-primary transition-transform group-hover:rotate-45" />
          ) : (
            <Moon className="w-5 h-5 group-hover:text-brand-primary transition-transform group-hover:-rotate-12" />
          )}
          <span className="text-[9px] font-mono uppercase group-hover:text-brand-primary">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </motion.div>
    </div>
  );
}
