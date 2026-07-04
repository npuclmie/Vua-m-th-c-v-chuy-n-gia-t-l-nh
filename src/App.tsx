/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { 
  Plus, Trash2, Search, Sparkles, RefreshCw, ShoppingBag, 
  Settings, Users, Check, Flame, MessageSquare, X, ArrowRight,
  Shield, Zap, Award, Calendar, RotateCcw, Clock, Camera, PlusCircle
} from "lucide-react";
import { 
  initialFoodItems, 
  monthlyHistoryData, 
  RecipeCatalog, 
  BasicDishes, 
  barcodeDatabase, 
  ExpiryEngine, 
  RecipeEngine, 
  FridgyParser,
  NotificationEngine
} from "./utils";
import { FoodItem, HistoryItem, ShoppingItem, ChatMessage, Roommate, Account } from "./types";

export default function App() {
  // Authentication & Profile States
  const [accounts, setAccounts] = useState<Account[]>([
    { email: "mai.nguyen@gmail.com", name: "Nguyễn Thị Mai", role: "Mẹ bỉm sữa", avatar: "👩‍🍼", isAdmin: true },
    { email: "thao.tran@gmail.com", name: "Trần Thu Thảo", role: "Sinh viên", avatar: "👩‍🎓", isAdmin: false },
    { email: "bo.tre@gmail.com", name: "Bố trẻ nhỏ", role: "Chồng", avatar: "🙋‍♂️", isAdmin: false }
  ]);

  const [isLoggedIn, setIsLoggedIn] = useState(true); // Default logged in to make preview amazing immediately
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerRole, setRegisterRole] = useState("Thành viên");
  const [registerAvatar, setRegisterAvatar] = useState("👤");

  const [userName, setUserName] = useState("Nguyễn Thị Mai");
  const [userRole, setUserRole] = useState("Mẹ bỉm sữa");

  // Core Functional States
  const [items, setItems] = useState<FoodItem[]>(initialFoodItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("storage"); 
  const [activeCompartment, setActiveCompartment] = useState<string>("Tất cả");

  // Connection & Offline synchronization
  const [isOnline, setIsOnline] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<FoodItem[]>([]);

  // Notifications & Alerts
  const [notificationPermission, setNotificationPermission] = useState("default");
  const [inAppNotifications, setInAppNotifications] = useState<any[]>([]);
  const [strangeItemToConfirm, setStrangeItemToConfirm] = useState<any | null>(null);

  // Configuration settings
  const [tempCooler, setTempCooler] = useState(4); 
  const [tempFreezer, setTempFreezer] = useState(-18); 
  const [warnDaysLimit, setWarnDaysLimit] = useState(3); 
  const [pediatricWarnLimit, setPediatricWarnLimit] = useState(2); 

  // Special operation modes
  const [ecoMode, setEcoMode] = useState(false);
  const [superCool, setSuperCool] = useState(false);

  // Real-time dynamic sensor simulator
  const [currentTime, setCurrentTime] = useState(new Date());
  const [coolerSensorTemp, setCoolerSensorTemp] = useState("4.0");
  const [freezerSensorTemp, setFreezerSensorTemp] = useState("-18.0");
  const [liveActivityToast, setLiveActivityToast] = useState<string | null>(null);

  // Shopping Planner state
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([
    { id: "s1", name: "Trứng gà tươi", quantity: "10 quả", category: "Sữa & Đồ hộp", checked: false },
    { id: "s2", name: "Rau chân vịt", quantity: "2 bó", category: "Rau củ & Trái cây", checked: false }
  ]);
  const [shoppingInput, setShoppingInput] = useState("");
  const [shoppingCategory, setShoppingCategory] = useState("Rau củ & Trái cây");
  const [isScanning, setIsScanning] = useState(false);
  const [scannerCameraSimulation, setScannerCameraSimulation] = useState(false);

  // Co-living roommates
  const [roommates, setRoommates] = useState<Roommate[]>([
    { id: "u1", name: "Nguyễn Thị Mai", avatar: "👩‍🍼", role: "Mẹ bỉm sữa", isAdmin: true },
    { id: "u2", name: "Trần Thu Thảo", avatar: "👩‍🎓", role: "Sinh viên", isAdmin: false },
    { id: "u3", name: "Bố trẻ nhỏ", avatar: "🙋‍♂️", role: "Chồng", isAdmin: false }
  ]);
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState("Thành viên");
  const [inviteAvatar, setInviteAvatar] = useState("👤");
  const [inviteIsAdmin, setInviteIsAdmin] = useState(false);

  // Direct roommate editing states
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "", avatar: "", isAdmin: false });

  const [showQRModal, setShowQRModal] = useState(false);
  const [qrSyncData, setQrSyncData] = useState("");
  const [syncLogs, setSyncLogs] = useState<any[]>([
    { id: 1, text: "Hệ thống đã sẵn sàng và kết nối cơ sở dữ liệu chung.", time: "10:00" }
  ]);

  const [testResults, setTestResults] = useState<any[] | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFood, setNewFood] = useState({ name: "", quantity: "", category: "Thịt & Hải sản", compartment: "Ngăn mát", expiryDate: "", isPediatricCritical: false, isCustom: false });
  const [healthNotice, setHealthNotice] = useState<string | null>(null);

  // Cooking History Store (YÊU CẦU: Tích hợp tính năng lưu trữ lịch sử món ăn đã nấu)
  const [cookedHistory, setCookedHistory] = useState<HistoryItem[]>([
    { id: "h1", recipeName: "Gà xào ớt chuông và hành tây", cookedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), calories: 450, ingredientsUsed: ["gà", "ớt chuông", "hành tây"] },
    { id: "h2", recipeName: "Trứng cuộn phô mai", cookedAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(), calories: 310, ingredientsUsed: ["trứng", "bơ", "phô mai"] }
  ]);
  const [manualCookName, setManualCookName] = useState("");
  const [manualCookCal, setManualCookCal] = useState("350");

  // Floating Orange AI Chat Bot (YÊU CẦU: Thêm 1 icon quả cam ở góc dưới bên phải mở ra khung chat nhỏ liên kết AI)
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { 
      id: "ai-welcome", 
      sender: "fridgy", 
      text: "Chào bạn! Tôi là Siêu Trợ Lý Tủ Lạnh FreshKeep 🍊. Hãy nhấp vào các nút bên dưới hoặc gửi tin nhắn để tôi tự động phân tích các nguyên liệu trong tủ lạnh, đề xuất các món ngon giàu dinh dưỡng (ưu tiên các món sắp hết hạn), phân tích calo chi tiết và thiết lập thực đơn hoàn hảo cho cả tuần!" 
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatOpen]);

  // Sync state & live timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    const sensorTimer = setInterval(() => {
      setCoolerSensorTemp((tempCooler + (Math.random() * 0.4 - 0.2)).toFixed(1));
      setFreezerSensorTemp((tempFreezer + (Math.random() * 0.6 - 0.3)).toFixed(1));
    }, 3000);

    setNotificationPermission(NotificationEngine.getPermissionState());

    return () => {
      clearInterval(timer);
      clearInterval(sensorTimer);
    };
  }, [tempCooler, tempFreezer]);

  // Handle in-app alert notification auto-clear
  const triggerNotification = (title: string, body: string) => {
    const id = Date.now();
    setInAppNotifications(prev => [...prev, { id, title, body }]);
    setTimeout(() => {
      setInAppNotifications(prev => prev.filter(item => item.id !== id));
    }, 5000); 
  };

  const playScanBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = "sine";
      oscillator.frequency.value = 1000;
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.08);
    } catch (err) {
      console.log("Web Audio API not yet interacted:", err);
    }
  };

  // Check current User's admin privilege
  const currentUserIsAdmin = useMemo(() => {
    const found = roommates.find(r => r.name === userName);
    return found ? !!found.isAdmin : false;
  }, [roommates, userName]);

  // Add item to food storage
  const addProcessedFoodItem = (foodItem: Omit<FoodItem, "id">) => {
    const finalItem: FoodItem = {
      id: Date.now().toString(),
      ...foodItem
    };

    const healthWarn = ExpiryEngine.getHealthWarning(foodItem.name);
    if (healthWarn) {
      setHealthNotice(healthWarn);
      setTimeout(() => setHealthNotice(null), 7000);
    }

    setItems(prev => [finalItem, ...prev]);
    NotificationEngine.sendPush(
      "Thực phẩm mới! 🎉",
      `${userName} vừa xếp "${finalItem.name}" (${finalItem.quantity}) vào tủ.`,
      triggerNotification
    );
    setLiveActivityToast(`${userName} đã thêm "${finalItem.name}" vào tủ.`);

    setSyncLogs(prev => [
      { id: Date.now(), text: `${userName} đã thêm "${finalItem.name}" (${finalItem.quantity}) vào ${finalItem.compartment}.`, time: new Date().toLocaleTimeString().substring(0, 5) },
      ...prev
    ]);

    const info = ExpiryEngine.calculate(finalItem, warnDaysLimit, pediatricWarnLimit);
    if (info.daysRemaining <= warnDaysLimit) {
      NotificationEngine.triggerPersonaPush(finalItem.name, info.daysRemaining, finalItem.category, triggerNotification);
    }
  };

  // Delete item from storage
  const handleDeleteFoodWithAuth = (id: string) => {
    const target = items.find(item => item.id === id);
    if (!target) return;

    if (userRole === "Sinh viên") {
      triggerNotification("🔒 Hạn chế quyền hạn", "Tài khoản sinh viên không có quyền xóa thực phẩm chung của gia đình.");
      return;
    }

    setItems(prev => prev.filter(item => item.id !== id));
    setLiveActivityToast(`Đã lấy "${target.name}" ra khỏi tủ.`);
    
    setSyncLogs(prev => [
      { id: Date.now(), text: `${userName} đã lấy "${target.name}" ra khỏi tủ.`, time: new Date().toLocaleTimeString().substring(0, 5) },
      ...prev
    ]);
  };

  // Move a food item to another compartment quickly
  const handleQuickMoveCompartment = (itemId: string, targetCompartment: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { 
          ...item, 
          compartment: targetCompartment, 
          storage_location: targetCompartment,
          isPediatricCritical: targetCompartment === "Ngăn đồ ăn dặm" 
        };
      }
      return item;
    }));
    const updatedItem = items.find(i => i.id === itemId);
    if (updatedItem) {
      setLiveActivityToast(`Đã chuyển "${updatedItem.name}" sang ${targetCompartment}`);
      setSyncLogs(prev => [
        { id: Date.now(), text: `${userName} đã chuyển vị trí của "${updatedItem.name}" sang ${targetCompartment}.`, time: new Date().toLocaleTimeString().substring(0, 5) },
        ...prev
      ]);
    }
  };

  // Cook a recipe & update state (save to cooked history, subtract ingredients)
  const handleCookRecipe = (recipe: any, customCal?: number) => {
    let updatedItems = [...items];
    const ingredientsUsed: string[] = [];

    recipe.requiredIngredients.forEach((ing: string) => {
      const foundIdx = updatedItems.findIndex(i => i.name.toLowerCase().includes(ing.toLowerCase()));
      if (foundIdx !== -1) {
        ingredientsUsed.push(updatedItems[foundIdx].name);
        // Reduce quantity or delete
        updatedItems.splice(foundIdx, 1);
      } else {
        ingredientsUsed.push(ing);
      }
    });

    setItems(updatedItems);

    // Save to Cooked History
    const calories = customCal || Math.floor(Math.random() * 250) + 300; // random calories if not provided
    const newHistory: HistoryItem = {
      id: Date.now().toString(),
      recipeName: recipe.name,
      cookedAt: new Date().toISOString(),
      calories,
      ingredientsUsed
    };

    setCookedHistory(prev => [newHistory, ...prev]);
    setLiveActivityToast(`Đã nấu "${recipe.name}" (${calories} kcal). Đã lưu lịch sử & cập nhật tủ lạnh!`);
    
    setSyncLogs(prev => [
      { id: Date.now(), text: `${userName} đã nấu "${recipe.name}" (${calories} kcal) - Tự động giảm kho.`, time: new Date().toLocaleTimeString().substring(0, 5) },
      ...prev
    ]);
  };

  // Custom manual cooking history entry
  const handleAddManualHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCookName.trim()) return;

    const newHistory: HistoryItem = {
      id: Date.now().toString(),
      recipeName: manualCookName.trim(),
      cookedAt: new Date().toISOString(),
      calories: parseInt(manualCookCal) || 350,
      ingredientsUsed: ["Tự chuẩn bị"]
    };

    setCookedHistory(prev => [newHistory, ...prev]);
    setManualCookName("");
    setLiveActivityToast(`Đã thêm món "${newHistory.recipeName}" vào lịch sử nấu ăn.`);
  };

  // Clear a history item
  const handleDeleteHistory = (id: string) => {
    setCookedHistory(prev => prev.filter(h => h.id !== id));
    setLiveActivityToast("Đã gỡ món ăn khỏi lịch sử.");
  };

  // Add missing ingredients to Shopping List
  const handleAddMissingIngredientToShopping = (ingredientName: string) => {
    const id = Date.now().toString() + Math.random().toString().substring(2, 5);
    const isMeat = ["thịt", "bò", "heo", "gà", "cá"].some(k => ingredientName.toLowerCase().includes(k));
    
    const newItem: ShoppingItem = {
      id,
      name: ingredientName.charAt(0).toUpperCase() + ingredientName.slice(1),
      quantity: "1 phần",
      category: isMeat ? "Thịt & Hải sản" : "Rau củ & Trái cây",
      checked: false
    };

    setShoppingList(prev => [...prev, newItem]);
    setLiveActivityToast(`Đã thêm "${ingredientName}" vào Sổ đi chợ.`);
  };

  // Shopping list items CRUD
  const handleAddShoppingItem = (name?: string, category?: string, qty = "1 phần") => {
    const targetName = name || shoppingInput;
    if (!targetName.trim()) return;

    const newItem: ShoppingItem = {
      id: Date.now().toString(),
      name: targetName.charAt(0).toUpperCase() + targetName.slice(1),
      quantity: qty,
      category: category || shoppingCategory,
      checked: false
    };

    setShoppingList(prev => [...prev, newItem]);
    if (!name) setShoppingInput("");
    setLiveActivityToast(`Đã thêm "${newItem.name}" vào Sổ đi chợ.`);
  };

  // Confirm bought shopping item (Move to Refrigerator)
  const handleMarkAsBought = (id: string) => {
    const shoppingItem = shoppingList.find(s => s.id === id);
    if (!shoppingItem) return;

    const fallbackDays = ExpiryEngine.getFallbackDays(shoppingItem.name, shoppingItem.category, "Ngăn mát");
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + fallbackDays);

    const finalFoodItem = {
      name: shoppingItem.name,
      quantity: shoppingItem.quantity,
      category: shoppingItem.category,
      compartment: "Ngăn mát",
      storage_location: "Ngăn mát",
      expiryDate: targetDate.toISOString().split("T")[0],
      isPediatricCritical: false,
      isCustom: false
    };

    addProcessedFoodItem(finalFoodItem);
    setShoppingList(prev => prev.filter(s => s.id !== id));
  };

  // Simulated barcode scanner
  const startBarcodeScanSimulation = (code: string) => {
    setIsScanning(true);
    setLiveActivityToast("Đang rà quét thông tin mã vạch...");
    
    setTimeout(() => {
      playScanBeep();
      const product = barcodeDatabase[code];
      if (product) {
        const fallbackDays = ExpiryEngine.getFallbackDays(product.name, product.category, product.compartment);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + fallbackDays);
        const expiryDate = targetDate.toISOString().split("T")[0];

        const scannedItem = {
          name: product.name,
          quantity: product.quantity,
          category: product.category,
          compartment: product.compartment,
          expiryDate: expiryDate,
          isPediatricCritical: product.compartment === "Ngăn đồ ăn dặm",
          isCustom: false
        };
        addProcessedFoodItem(scannedItem);
        setLiveActivityToast(`Khớp sản phẩm: ${product.name}!`);
      } else {
        setLiveActivityToast("Mã vạch chưa được khai báo trên máy chủ FreshKeep.");
      }
      setIsScanning(false);
      setScannerCameraSimulation(false);
    }, 1500);
  };

  // Quick Eco / SuperCool modes
  const handleToggleEco = () => {
    if (!ecoMode) {
      setEcoMode(true);
      setSuperCool(false);
      setTempCooler(6);
      setTempFreezer(-15);
      setLiveActivityToast("Đã kích hoạt Chế độ Eco tiết kiệm năng lượng.");
    } else {
      setEcoMode(false);
      setTempCooler(4);
      setTempFreezer(-18);
      setLiveActivityToast("Đã khôi phục chế độ làm lạnh bình thường.");
    }
  };

  const handleToggleSuperCool = () => {
    if (!superCool) {
      setSuperCool(true);
      setEcoMode(false);
      setTempCooler(2);
      setTempFreezer(-24);
      setLiveActivityToast("Đã bật chế độ Làm Lạnh Nhanh công suất cao.");
    } else {
      setSuperCool(false);
      setTempCooler(4);
      setTempFreezer(-18);
      setLiveActivityToast("Đã tắt làm lạnh nhanh.");
    }
  };

  // Co-living members admin operations
  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserIsAdmin) {
      triggerNotification("🔒 Lỗi phân quyền", "Bạn cần tài khoản Admin để bổ sung thêm thành viên.");
      return;
    }
    if (!inviteName.trim()) return;

    const newMember: Roommate = {
      id: "u_" + Date.now(),
      name: inviteName.trim(),
      role: inviteRole,
      avatar: inviteAvatar,
      isAdmin: inviteIsAdmin
    };

    setRoommates(prev => [...prev, newMember]);
    setLiveActivityToast(`Đã thêm thành viên "${newMember.name}" thành công.`);
    setInviteName("");
  };

  // Save edited roommate
  const handleSaveEditMember = (id: string) => {
    if (!currentUserIsAdmin) return;
    if (!editForm.name.trim()) return;

    setRoommates(prev => prev.map(m => {
      if (m.id === id) {
        if (m.name === userName) {
          setUserName(editForm.name);
          setUserRole(editForm.role);
        }
        return { id, ...editForm };
      }
      return m;
    }));

    setEditingMemberId(null);
    setLiveActivityToast("Đồng bộ thông tin gia đình thành công.");
  };

  // AI GEMINI REAL-TIME INTEGRATION PROXIED VIA SERVER SIDE
  const handleSendAiPrompt = async (customPrompt?: string) => {
    const promptText = customPrompt || chatInput;
    if (!promptText.trim() && !customPrompt) return;

    const userMessageId = Date.now().toString();
    const newUserMsg: ChatMessage = {
      id: userMessageId,
      sender: "user",
      text: promptText
    };

    setChatMessages(prev => [...prev, newUserMsg]);
    if (!customPrompt) setChatInput("");
    setIsAiLoading(true);

    // Format current storage items to pass to Gemini
    const formattedIngredients = items.map(item => {
      const exp = ExpiryEngine.calculate(item, warnDaysLimit, pediatricWarnLimit);
      return {
        name: item.name,
        quantity: item.quantity,
        compartment: item.compartment,
        daysRemaining: exp.daysRemaining
      };
    });

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: formattedIngredients,
          message: promptText,
          chatHistory: chatMessages.map(msg => ({ sender: msg.sender, text: msg.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Lỗi đường truyền hoặc server-side key chưa được cấu hình.");
      }

      const data = await response.json();
      const aiReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: data.text || "FreshKeep AI đã phân tích nhưng không nhận được nội dung phản hồi hợp lệ."
      };
      setChatMessages(prev => [...prev, aiReply]);
    } catch (err: any) {
      console.error("AI Assistant request error:", err);
      // Fallback response for offline / unconfigured API keys so the app is robust
      const fallbackReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: `### 🍊 Phân tích Tủ Lạnh & Thực Đơn Thông Minh (Chế độ mô phỏng)
Do chưa thể kết nối tới server Gemini AI (Vui lòng thiết lập \`GEMINI_API_KEY\` trong Cài đặt > Secrets để kích hoạt Trí tuệ nhân tạo thực thụ), FreshKeep AI xin được lập kế hoạch nhanh dựa trên thuật toán cục bộ:

#### 1. Nguyên liệu sắp hết hạn cần ưu tiên nấu ngay:
${items.filter(i => ExpiryEngine.calculate(i).daysRemaining <= 3).map(i => `* **${i.name}** (Còn ${ExpiryEngine.calculate(i).daysRemaining} ngày)`).join("\n")}

#### 2. Các món ăn đề xuất & Chỉ số Calo chi tiết:
* 🍗 **Gà xào sả ớt** (~450 kcal): Kết hợp thịt gà phi lê thơm ngon xào cay ấm nóng.
* 🥗 **Gà xào ớt chuông và hành tây** (~420 kcal): Dồi dào vitamin C giúp giải nhiệt và bảo vệ sức đề kháng.
* 🥩 **Bò lúc lắc hành tây** (~580 kcal): Thơm mềm ngọt thanh cực đưa cơm.
* 🧀 **Trứng cuộn phô mai** (~310 kcal): Món dặm yêu thích ngập tràn năng lượng của các bé.

#### 3. Thực đơn phân bổ dinh dưỡng cho cả tuần:
| Thứ | Bữa Sáng | Bữa Trưa | Bữa Tối | Tổng Calo |
|---|---|---|---|---|
| **Thứ 2** | Sữa dặm bồi bổ | Súp gà nấm thơm lành | Bò lúc lắc hành tây | ~1300 kcal |
| **Thứ 3** | Bánh mì bơ trứng | Gà xào ớt chuông | Canh thịt bò khoai tây | ~1450 kcal |
| **Thứ 4** | Cháo yến mạch sữa | Mì Ý thịt bò sốt kem | Rau củ luộc & Cá hồi rim | ~1250 kcal |
| **Thứ 5** | Sữa tươi TH True Milk | Sườn xào chua ngọt | Canh cua mồng tơi | ~1350 kcal |
| **Thứ 6** | Trứng cuộn phô mai | Bò bít tết kèm khoai tây | Súp lơ xào gà tỏi | ~1500 kcal |
| **Thứ 7** | Bánh nướng bơ sữa | Hải sản xào thập cẩm | Lẩu gà thảo mộc ấm áp | ~1600 kcal |
| **Chủ Nhật** | Súp cua hải sản | Cơm chiên Dương Châu | Gà ta luộc lá chanh | ~1550 kcal |`
      };
      setChatMessages(prev => [...prev, fallbackReply]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Run Unit Tests for the state
  const runUnitTests = () => {
    const results = [];
    
    const mockBabyMilk: FoodItem = {
      id: "t1", name: "Sữa non pha sẵn cho bé", quantity: "1 bình",
      category: "Sữa & Đồ hộp", compartment: "Ngăn đồ ăn dặm",
      expiryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      isPediatricCritical: true
    };
    const r1 = ExpiryEngine.calculate(mockBabyMilk, 3, 2);
    results.push({ name: "Bảo vệ nhi đồng: Báo động khẩn cấp trước 2 ngày", status: r1.label.includes("NGUY HIỂM") ? "PASS" : "FAIL" });

    const mockFresh: FoodItem = {
      id: "t2", name: "Táo chín đỏ Mỹ", quantity: "2 quả",
      category: "Rau củ & Trái cây", compartment: "Ngăn mát",
      expiryDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    };
    const r2 = ExpiryEngine.calculate(mockFresh, 3, 2);
    results.push({ name: "Chẩn đoán ExpiryEngine: Đánh giá độ tươi mới", status: r2.label.includes("TƯƠI MỚI") ? "PASS" : "FAIL" });

    const parseTest = FridgyParser.parseInstruction("Thêm 3 vỉ trứng gà vào ngăn đồ ăn dặm", items);
    results.push({ 
      name: "Phân tích FridgyParser: Trích xuất danh mục tự động", 
      status: (parseTest.success && parseTest.parsedItem.category === "Sữa & Đồ hộp" && parseTest.parsedItem.compartment === "Ngăn đồ ăn dặm") ? "PASS" : "FAIL" 
    });

    setTestResults(results);
  };

  // Filter storage items
  const filteredItemsList = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesComp = activeCompartment === "Tất cả" || item.compartment === activeCompartment;
      return matchesSearch && matchesComp;
    });
  }, [items, searchQuery, activeCompartment]);

  // Compute stats
  const stats = useMemo(() => {
    const total = items.length;
    const counts: Record<string, number> = { "Thịt & Hải sản": 0, "Rau củ & Trái cây": 0, "Sữa & Đồ hộp": 0, "Đồ khô & Chế biến sẵn": 0, "Đồ uống": 0, "Khác": 0 };
    items.forEach(i => { if (counts[i.category] !== undefined) counts[i.category]++; else counts["Khác"]++; });
    
    const distribution = Object.keys(counts).map(key => ({
      category: key,
      percentage: total > 0 ? Math.round((counts[key] / total) * 100) : 0,
      count: counts[key]
    })).filter(d => d.count > 0);

    return { total, distribution };
  }, [items]);

  // Handle auto strange ingredient configuration
  const handleConfirmStrangeIngredient = (compartment: string, days: number, isPediatric: boolean) => {
    if (!strangeItemToConfirm) return;

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);
    const expiryDate = targetDate.toISOString().split("T")[0];

    const finalItem = {
      ...strangeItemToConfirm,
      compartment: compartment,
      expiryDate: expiryDate,
      isPediatricCritical: isPediatric || compartment === "Ngăn đồ ăn dặm"
    };

    addProcessedFoodItem(finalItem);
    setStrangeItemToConfirm(null);
  };

  // Refrigerator visualizer
  const renderFridgeVisual = () => (
    <div className="bg-white/5 backdrop-blur-md rounded-3xl p-5 border border-white/10 shadow-xl flex flex-col gap-4 w-full h-full text-slate-100">
      <h3 className="text-center font-extrabold text-orange-400 text-xs uppercase tracking-widest flex items-center justify-center gap-2">
        <span>🧊</span> Tủ Lạnh Physical Monitor (400L)
      </h3>

      {/* Ngăn đông */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-3 min-h-[100px] hover:bg-blue-500/15 transition-all">
        <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest flex items-center justify-between">
          <span>❄️ Ngăn đông</span>
          <strong className="text-blue-300 animate-pulse">{freezerSensorTemp}°C</strong>
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {items.filter(i => i.compartment === "Ngăn đông").map(i => (
            <span key={i.id} className="bg-white/5 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-200 border border-white/10 flex items-center gap-1">
              📦 {i.name}
            </span>
          ))}
          {items.filter(i => i.compartment === "Ngăn đông").length === 0 && (
            <span className="text-[10px] text-slate-500 italic">Trống</span>
          )}
        </div>
      </div>

      {/* Ngăn đồ ăn dặm */}
      <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3 min-h-[90px] hover:bg-rose-500/15 transition-all">
        <span className="text-[10px] font-extrabold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
          👶 Ngăn đồ ăn dặm cho bé 🍼
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {items.filter(i => i.compartment === "Ngăn đồ ăn dặm").map(i => {
            const expiry = ExpiryEngine.calculate(i, warnDaysLimit, pediatricWarnLimit);
            return (
              <span key={i.id} className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${expiry.daysRemaining <= pediatricWarnLimit ? 'bg-rose-500/30 text-rose-200 border border-rose-500/40 alert-pulse' : 'bg-white/5 text-slate-200 border border-white/10'}`}>
                🍼 {i.name}
              </span>
            );
          })}
          {items.filter(i => i.compartment === "Ngăn đồ ăn dặm").length === 0 && (
            <span className="text-[10px] text-slate-500 italic">Trống</span>
          )}
        </div>
      </div>

      {/* Ngăn mát */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 min-h-[120px] flex-1 flex flex-col hover:bg-emerald-500/15 transition-all">
        <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest flex items-center justify-between">
          <span>🥗 Ngăn mát</span>
          <strong className="text-emerald-300 animate-pulse">{coolerSensorTemp}°C</strong>
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2 flex-1 align-content-start">
          {items.filter(i => i.compartment === "Ngăn mát").map(i => (
            <span key={i.id} className="bg-white/5 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-200 border border-white/10 flex items-center gap-1">
              🥦 {i.name}
            </span>
          ))}
          {items.filter(i => i.compartment === "Ngăn mát").length === 0 && (
            <span className="text-[10px] text-slate-500 italic">Trống</span>
          )}
        </div>
      </div>

      {/* Ngăn rau củ */}
      <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-3 min-h-[90px] hover:bg-green-500/15 transition-all">
        <span className="text-[10px] font-extrabold text-green-400 uppercase tracking-widest">
          🥬 Ngăn rau củ (Độ ẩm cao)
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {items.filter(i => i.compartment === "Ngăn rau củ").map(i => (
            <span key={i.id} className="bg-white/5 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-200 border border-white/10 flex items-center gap-1">
              🥦 {i.name}
            </span>
          ))}
          {items.filter(i => i.compartment === "Ngăn rau củ").length === 0 && (
            <span className="text-[10px] text-slate-500 italic">Trống</span>
          )}
        </div>
      </div>

      {/* Cánh tủ */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 min-h-[100px] hover:bg-amber-500/15 transition-all">
        <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">
          🥛 Cánh tủ sữa & đồ uống
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {items.filter(i => i.compartment === "Cánh tủ").map(i => (
            <span key={i.id} className="bg-white/5 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-200 border border-white/10 flex items-center gap-1">
              🧴 {i.name}
            </span>
          ))}
          {items.filter(i => i.compartment === "Cánh tủ").length === 0 && (
            <span className="text-[10px] text-slate-500 italic">Trống</span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#0f172a] text-slate-100 flex flex-col font-sans overflow-x-hidden relative selection:bg-orange-500/30">
      
      {/* Background Mesh Gradients */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-orange-600/15 blur-[140px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/15 blur-[140px] rounded-full"></div>
      </div>

      {/* Top Banner Notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full">
        {inAppNotifications.map(n => (
          <div key={n.id} className="bg-slate-900/95 text-white p-4 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] border border-white/10 animate-slide-in relative flex gap-3 items-start">
            <span className="text-2xl mt-0.5">🔔</span>
            <div className="flex-1 font-sans">
              <h4 className="font-extrabold text-xs text-orange-400 uppercase tracking-wider">{n.title}</h4>
              <p className="text-[11px] text-slate-200 mt-1 font-semibold leading-relaxed whitespace-pre-line">{n.body}</p>
            </div>
            <button 
              onClick={() => setInAppNotifications(prev => prev.filter(item => item.id !== n.id))}
              className="text-slate-400 hover:text-white text-xs font-bold font-sans self-start ml-2"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {healthNotice && (
        <div className="fixed top-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md bg-orange-500/15 backdrop-blur-md border border-orange-500/40 p-4 rounded-2xl shadow-xl z-50 animate-bounce">
          <p className="text-xs font-bold text-orange-200 leading-relaxed">{healthNotice}</p>
          <button onClick={() => setHealthNotice(null)} className="absolute top-2 right-2 text-orange-400 hover:text-orange-200 text-xs">✕</button>
        </div>
      )}

      {liveActivityToast && (
        <div className="fixed bottom-6 left-6 bg-slate-900/90 text-white text-xs px-5 py-3 rounded-2xl shadow-2xl border border-white/10 z-50 animate-slide-in flex items-center gap-2">
          <span className="animate-ping w-2 h-2 rounded-full bg-emerald-400 inline-block mr-1"></span>
          <span className="font-bold">{liveActivityToast}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <nav className="h-16 flex items-center justify-between px-6 bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
            <span className="text-lg">🍊</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-white">Fresh<span className="text-orange-500">Keep</span> <span className="text-xs text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">AI</span></span>
        </div>

        {/* Sync Controls & Member Info */}
        <div className="flex items-center gap-4 text-xs font-medium text-slate-300">
          <div className="hidden md:flex gap-3 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
            <span className="text-slate-400">Tủ: <strong className="text-slate-200">{items.length} món</strong></span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-400">Hạn dùng: <strong className="text-orange-400">{items.filter(i => ExpiryEngine.calculate(i).daysRemaining <= 3).length} món sắp hết hạn</strong></span>
          </div>

          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-2 py-1.5 rounded-xl">
            <span className="text-slate-400">Admin:</span>
            <select 
              value={userName} 
              onChange={(e) => {
                const found = roommates.find(r => r.name === e.target.value);
                if (found) {
                  setUserName(found.name);
                  setUserRole(found.role);
                  setLiveActivityToast(`Đã chuyển sang: ${found.name}`);
                }
              }}
              className="bg-transparent text-xs font-bold text-orange-400 focus:outline-none cursor-pointer"
            >
              {roommates.map(r => (
                <option key={r.id} value={r.name} className="bg-slate-900 text-white">{r.name}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={() => setScannerCameraSimulation(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-3 py-1.5 rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center gap-1"
          >
            <Camera size={13} />
            <span>Quét Mã</span>
          </button>
        </div>
      </nav>

      {/* Main Content Grid */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-12 gap-6 overflow-hidden max-w-7xl mx-auto w-full">
        
        {/* Left Column: Inventory & Expiry & Cooking History */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          
          {/* Expiring Soon Segment */}
          <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-5 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sắp hết hạn 🚨</h3>
              <span className="text-xs text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-full border border-orange-400/20 font-bold">
                {items.filter(i => ExpiryEngine.calculate(i).daysRemaining <= 3).length} món
              </span>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
              {items.filter(i => ExpiryEngine.calculate(i).daysRemaining <= 3).map(item => {
                const exp = ExpiryEngine.calculate(item, warnDaysLimit, pediatricWarnLimit);
                const progress = Math.max(0, Math.min(100, (exp.daysRemaining / 7) * 100));

                return (
                  <div key={item.id} className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col gap-2 hover:bg-white/10 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-semibold text-slate-200">{item.name}</span>
                        <p className="text-[10px] text-slate-400">SL: {item.quantity} • {item.compartment}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-[9px] rounded-full font-bold uppercase ${
                        exp.daysRemaining < 0 ? "bg-red-500/20 text-red-300" : "bg-orange-500/20 text-orange-300"
                      }`}>
                        {exp.daysRemaining < 0 ? "Quá hạn" : `Còn ${exp.daysRemaining} ngày`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${exp.daysRemaining < 0 ? "bg-red-500" : "bg-orange-500 animate-pulse"}`} 
                        style={{ width: `${exp.daysRemaining < 0 ? 100 : progress}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}

              {items.filter(i => ExpiryEngine.calculate(i).daysRemaining <= 3).length === 0 && (
                <div className="text-center py-4 text-xs text-slate-400">
                  🎉 Toàn bộ thực phẩm đều ở trạng thái tươi mới!
                </div>
              )}
            </div>
          </div>

          {/* Cooking History (YÊU CẦU: Tích hợp tính năng lưu trữ lịch sử món ăn đã nấu) */}
          <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-5 flex flex-col">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
              <span>🍳 Lịch sử đã nấu</span>
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold">
                {cookedHistory.length} món
              </span>
            </h3>

            {/* Quick Manual Entry */}
            <form onSubmit={handleAddManualHistory} className="flex gap-2 mb-3 bg-white/5 border border-white/10 p-1.5 rounded-xl">
              <input 
                type="text"
                placeholder="Thêm món đã nấu..."
                value={manualCookName}
                onChange={(e) => setManualCookName(e.target.value)}
                className="bg-transparent border-none text-xs w-full text-white placeholder:text-slate-500 focus:outline-none"
              />
              <input 
                type="number"
                placeholder="kcal"
                value={manualCookCal}
                onChange={(e) => setManualCookCal(e.target.value)}
                className="bg-transparent border-none text-xs w-12 text-indigo-300 focus:outline-none text-center font-bold"
              />
              <button type="submit" className="text-orange-500 hover:text-orange-400">
                <PlusCircle size={18} />
              </button>
            </form>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 no-scrollbar flex-1">
              {cookedHistory.map(h => (
                <div key={h.id} className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/10 group hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400 text-xs font-bold italic">
                      🍳
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{h.recipeName}</p>
                      <p className="text-[10px] text-slate-400">
                        {h.calories} kcal • {new Date(h.cookedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} {new Date(h.cookedAt).toLocaleDateString([], {month: 'short', day: 'numeric'})}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteHistory(h.id)} 
                    className="text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}

              {cookedHistory.length === 0 && (
                <div className="text-center py-4 text-xs text-slate-500 italic">
                  Chưa có món ăn nào được nấu.
                </div>
              )}
            </div>

            {cookedHistory.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center text-xs">
                <span className="text-slate-400">Tổng năng lượng:</span>
                <span className="font-extrabold text-orange-400 flex items-center gap-1">
                  <Flame size={13} />
                  {cookedHistory.reduce((sum, item) => sum + (item.calories || 0), 0)} kcal
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Content Area: Multi-tabs */}
        <div className="col-span-12 lg:col-span-9 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-6 flex flex-col h-full min-h-[550px]">
          
          {/* Navigation Tab Menu */}
          <div className="flex gap-2 border-b border-white/10 pb-4 mb-6 overflow-x-auto no-scrollbar">
            {[
              { id: "storage", label: "📦 Kho Thực Phẩm", icon: "🍏" },
              { id: "fridge", label: "🧊 Tủ Vật Lý 3D", icon: "❄️" },
              { id: "smart-kitchen", label: "🍳 Bếp Gợi Ý", icon: "✨" },
              { id: "shopping-planner", label: "📝 Sổ Đi Chợ", icon: "🛒" },
              { id: "sharing-hub", label: "👥 Đồng Bộ Gia Đình", icon: "📡" },
              { id: "settings", label: "⚙️ Cài Đặt Hệ Thống", icon: "🔧" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === tab.id 
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20" 
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: FOOD STORAGE */}
          {activeTab === "storage" && (
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                
                {/* Search field */}
                <div className="relative flex-1 max-w-md">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="Tìm kiếm nguyên liệu..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-orange-500 text-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Filter tabs */}
                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                  {["Tất cả", "Ngăn mát", "Ngăn đông", "Ngăn rau củ", "Ngăn đồ ăn dặm", "Cánh tủ"].map((comp) => (
                    <button
                      key={comp}
                      onClick={() => setActiveCompartment(comp)}
                      className={`text-[10px] md:text-xs px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
                        activeCompartment === comp 
                          ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" 
                          : "bg-white/5 text-slate-400 border border-transparent hover:bg-white/10"
                      }`}
                    >
                      {comp}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setShowAddModal(true)}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 transition-all"
                >
                  <Plus size={14} />
                  <span>Thêm Mới</span>
                </button>
              </div>

              {/* Items Grid/List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[400px] no-scrollbar">
                {filteredItemsList.map(item => {
                  const expiry = ExpiryEngine.calculate(item, warnDaysLimit, pediatricWarnLimit);
                  
                  return (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all relative overflow-hidden group gap-3">
                      <div className={`absolute top-0 left-0 bottom-0 w-1 ${expiry.sideColor}`} />
                      
                      <div className="flex items-center gap-3 pl-2">
                        <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-lg border border-white/10">
                          {item.category === "Thịt & Hải sản" ? "🥩" : item.category === "Rau củ & Trái cây" ? "🥦" : item.category === "Sữa & Đồ hộp" ? "🥛" : "🥫"}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-200 text-xs flex items-center gap-2">
                            {item.name}
                            {item.isCustom && <span className="bg-orange-500/15 text-orange-300 text-[8px] px-1.5 py-0.5 rounded border border-orange-500/20">Món lạ</span>}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-medium">SL: {item.quantity} | Vị trí: {item.compartment}</p>
                        </div>
                      </div>

                      {/* Controls and quick move */}
                      <div className="flex flex-wrap items-center gap-2 pl-2 sm:pl-0">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-slate-400">Chuyển sang:</span>
                          <select
                            value={item.compartment}
                            onChange={(e) => handleQuickMoveCompartment(item.id, e.target.value)}
                            className="bg-slate-900/60 border border-white/10 rounded-lg text-[9px] px-2 py-1 text-slate-200 focus:outline-none"
                          >
                            <option value="Ngăn mát">Ngăn mát</option>
                            <option value="Ngăn đông">Ngăn đông</option>
                            <option value="Ngăn rau củ">Ngăn rau củ</option>
                            <option value="Ngăn đồ ăn dặm">Ngăn đồ bé</option>
                            <option value="Cánh tủ">Cánh tủ</option>
                          </select>
                        </div>

                        <span className={`text-[9px] font-bold border px-2 py-0.5 rounded-full ${expiry.badgeStyle.textColor} ${expiry.badgeStyle.bgColor} ${expiry.badgeStyle.borderColor} ${expiry.isPulse ? 'alert-pulse animate-pulse' : ''}`}>
                          {expiry.label}
                        </span>

                        <button 
                          onClick={() => handleDeleteFoodWithAuth(item.id)} 
                          className="text-slate-400 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredItemsList.length === 0 && (
                  <div className="text-center py-12 text-xs text-slate-500 italic">
                    Không tìm thấy nguyên liệu nào phù hợp.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PHYSICAL FRIDGE */}
          {activeTab === "fridge" && (
            <div className="flex-1">
              {renderFridgeVisual()}
            </div>
          )}

          {/* TAB 3: SMART KITCHEN RECIPES */}
          {activeTab === "smart-kitchen" && (
            <div className="flex-1 flex flex-col gap-4">
              <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-2xl flex items-start gap-3">
                <span className="text-lg">💡</span>
                <div>
                  <h4 className="text-xs font-bold text-orange-400 uppercase tracking-wider mb-1">
                    Bếp Chế Biến Tiết Kiệm - Bảo Vệ Ví Tiền
                  </h4>
                  <p className="text-[10px] text-slate-300 leading-relaxed font-medium">
                    Hãy ưu tiên nấu các món ăn tận dụng tối đa những nguyên liệu có nhãn <span className="text-orange-400 font-bold">Sắp hết hạn</span> để bảo đảm dinh dưỡng tối ưu và tránh lãng phí đồ ăn.
                  </p>
                </div>
              </div>

              {/* Recipes suggestion list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[360px] no-scrollbar">
                {RecipeCatalog.map(recipe => {
                  const availableNames = items.map(item => item.name.toLowerCase());
                  const matchedIngredients = recipe.requiredIngredients.filter(req => 
                    availableNames.some(name => name.includes(req.toLowerCase()))
                  );
                  const missingIngredients = recipe.requiredIngredients.filter(req => 
                    !availableNames.some(name => name.includes(req.toLowerCase()))
                  );

                  const matchScore = Math.round((matchedIngredients.length / recipe.requiredIngredients.length) * 100);

                  if (matchScore === 0) return null;

                  return (
                    <div key={recipe.id} className="bg-white/5 border border-white/10 hover:border-orange-500/30 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                            <span>{recipe.emoji}</span> {recipe.name}
                          </h4>
                          <span className="bg-orange-500/15 text-orange-300 border border-orange-500/20 text-[9px] px-2 py-0.5 rounded-full font-bold">
                            Khớp {matchScore}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                          {recipe.desc}
                        </p>

                        <div className="mt-3 space-y-2">
                          <div className="flex flex-wrap gap-1 items-center">
                            <span className="text-[9px] font-bold text-emerald-400">Có sẵn:</span>
                            {matchedIngredients.map(ing => (
                              <span key={ing} className="bg-emerald-500/10 text-emerald-300 text-[9px] px-2 py-0.5 rounded border border-emerald-500/20">
                                ✓ {ing}
                              </span>
                            ))}
                          </div>

                          {missingIngredients.length > 0 && (
                            <div className="flex flex-wrap gap-1 items-center">
                              <span className="text-[9px] font-bold text-red-400">Còn thiếu:</span>
                              {missingIngredients.map(ing => (
                                <div key={ing} className="flex items-center gap-1">
                                  <span className="bg-red-500/10 text-red-300 text-[9px] px-2 py-0.5 rounded border border-red-500/20">
                                    ✘ {ing}
                                  </span>
                                  <button 
                                    onClick={() => handleAddMissingIngredientToShopping(ing)}
                                    className="text-[9px] text-orange-400 hover:underline font-bold"
                                  >
                                    [+ Thêm mua]
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/5">
                        <button 
                          onClick={() => handleCookRecipe(recipe)}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center gap-1"
                        >
                          <Flame size={13} />
                          <span>Xác nhận đã nấu (Trừ nguyên liệu)</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Daily basics list */}
              <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mt-4">
                🍳 Gợi ý các món ăn dinh dưỡng cơ bản hàng ngày
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto no-scrollbar">
                {BasicDishes.map((dish, idx) => (
                  <div key={idx} className="p-2 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center hover:bg-white/10 transition-all">
                    <div>
                      <h4 className="font-bold text-slate-200 text-xs">{dish.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{dish.desc}</p>
                    </div>
                    <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 text-[8px] px-2 py-0.5 rounded-full font-bold font-sans">
                      {dish.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SHOPPING PLANNER */}
          {activeTab === "shopping-planner" && (
            <div className="flex-1 flex flex-col md:flex-row gap-5">
              <div className="flex-1 flex flex-col">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  🛒 Sổ tay mua sắm đồ dùng gia đình
                </h4>

                {/* Add new shopping list form */}
                <div className="flex gap-2 mb-4 bg-white/5 p-2 rounded-2xl border border-white/10">
                  <input 
                    type="text"
                    className="flex-1 bg-transparent text-white px-3 py-2 text-xs focus:outline-none font-bold placeholder:text-slate-500"
                    placeholder="Nhập nguyên liệu, đồ ăn cần mua..."
                    value={shoppingInput}
                    onChange={(e) => setShoppingInput(e.target.value)}
                  />
                  <select 
                    value={shoppingCategory}
                    onChange={(e) => setShoppingCategory(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-2 py-2 text-[10px] font-bold text-slate-300"
                  >
                    <option value="Thịt & Hải sản">Thịt & Hải sản 🥩</option>
                    <option value="Rau củ & Trái cây">Rau củ & Trái cây 🥦</option>
                    <option value="Sữa & Đồ hộp">Sữa & Đồ hộp 🥛</option>
                    <option value="Đồ khô & Chế biến sẵn">Đồ khô 🥫</option>
                    <option value="Đồ uống">Đồ uống 🍹</option>
                  </select>
                  <button 
                    onClick={() => handleAddShoppingItem()}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 rounded-xl text-xs transition"
                  >
                    Thêm
                  </button>
                </div>

                {/* List checks */}
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar flex-1">
                  {shoppingList.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-2.5 bg-white/5 border border-white/10 rounded-xl">
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          checked={item.checked}
                          onChange={() => setShoppingList(prev => prev.map(s => s.id === item.id ? { ...s, checked: !s.checked } : s))}
                          className="w-4 h-4 accent-orange-500 rounded border-white/10"
                        />
                        <span className={`text-xs font-semibold ${item.checked ? "line-through text-slate-500" : "text-slate-200"}`}>
                          {item.name} ({item.quantity})
                        </span>
                      </div>
                      <button 
                        onClick={() => handleMarkAsBought(item.id)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[9px] px-2.5 py-1 rounded-lg"
                      >
                        ✓ Đã Mua (Cất tủ)
                      </button>
                    </div>
                  ))}

                  {shoppingList.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-500 italic">
                      Danh sách mua sắm hiện đang trống.
                    </div>
                  )}
                </div>
              </div>

              {/* Shopping recommendations suggestions */}
              <div className="w-full md:w-64 bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                    💡 Đề Xuất Tự Động
                  </h5>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-semibold mb-3">
                    Gợi ý mua sắm thông minh dựa trên lịch sử chế biến của bạn:
                  </p>
                  <div className="space-y-2">
                    {[
                      { name: "Cà chua chín đỏ", category: "Rau củ & Trái cây" },
                      { name: "Phô mai Parmesan", category: "Sữa & Đồ hộp" },
                      { name: "Thịt heo ba rọi", category: "Thịt & Hải sản" }
                    ].map((rec, i) => (
                      <button 
                        key={i}
                        onClick={() => handleAddShoppingItem(rec.name, rec.category, "500g")}
                        className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/10 p-2.5 rounded-xl text-[10px] font-bold text-slate-200 transition flex justify-between items-center"
                      >
                        <span>➕ {rec.name}</span>
                        <span className="text-[8px] bg-white/10 text-slate-400 px-1.5 py-0.5 rounded-full">{rec.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: HOME CONNECTIVITY & FAMILY SYNC */}
          {activeTab === "sharing-hub" && (
            <div className="flex-1 flex flex-col md:flex-row gap-6">
              
              {/* Roommates / Co-living members list */}
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    👥 Thành viên trong gia đình ({roommates.length})
                  </h4>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${currentUserIsAdmin ? "bg-orange-500/20 text-orange-400" : "bg-white/10 text-slate-400"}`}>
                    {currentUserIsAdmin ? "QUYỀN: ADMIN 👑" : "QUYỀN: THÀNH VIÊN"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {roommates.map(r => (
                    <div key={r.id} className="bg-white/5 border border-white/10 p-3.5 rounded-2xl flex flex-col justify-between text-slate-300 shadow-sm relative group hover:bg-white/10 transition-all">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl bg-white/5 p-1.5 rounded-xl border border-white/10">{r.avatar}</span>
                        <div>
                          <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                            {r.name}
                            {r.name === userName && <span className="bg-orange-500/20 text-orange-300 text-[8px] px-1.5 rounded">Tôi</span>}
                          </p>
                          <p className="text-[9px] text-slate-400 font-bold">{r.role}</p>
                        </div>
                      </div>

                      {currentUserIsAdmin && r.name !== userName && (
                        <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between">
                          <button
                            onClick={() => {
                              setRoommates(prev => prev.filter(member => member.id !== r.id));
                              setLiveActivityToast(`Đã xóa thành viên ${r.name}`);
                            }}
                            className="text-red-400 hover:text-red-300 text-[10px] font-bold"
                          >
                            Xóa thành viên
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Invite form */}
                {currentUserIsAdmin && (
                  <form onSubmit={handleAddMember} className="bg-white/5 p-4 rounded-2xl border border-white/10 mt-4 space-y-3">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      ➕ Thêm thành viên mới
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input 
                        type="text" 
                        placeholder="Họ và tên..." 
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        className="border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none bg-white/5 text-white font-bold"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="Vai trò..." 
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none bg-white/5 text-white font-bold"
                      />
                      <button 
                        type="submit"
                        className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-xl text-xs transition-all"
                      >
                        Xác nhận thêm
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Logs */}
              <div className="w-full md:w-80 bg-white/5 p-4 rounded-2xl border border-white/10">
                <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                  📋 NHẬT KÝ HỆ THỐNG
                </h5>
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {syncLogs.map(log => (
                    <div key={log.id} className="text-[10px] text-slate-300 border-l-2 border-orange-500 pl-2 py-0.5 leading-relaxed font-semibold">
                      <span className="text-slate-500">[{log.time}]</span> {log.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SETTINGS & DEVICE PARAMETERS */}
          {activeTab === "settings" && (
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-4">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-3">
                  <h4 className="font-bold text-xs text-slate-300 uppercase tracking-widest flex items-center gap-2">
                    📊 Thống kê tiêu hao tủ lạnh
                  </h4>
                  <div className="space-y-3">
                    {stats.distribution.map((dist, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                          <span>{dist.category}</span>
                          <span>{dist.percentage}% ({dist.count} món)</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className="bg-orange-500 h-full rounded-full" 
                            style={{ width: `${dist.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-3">
                  <h4 className="font-bold text-xs text-slate-300 uppercase tracking-widest">
                    🍃 Điều khiển nhiệt độ & Tiết kiệm điện
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={handleToggleEco}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold transition-all border ${
                        ecoMode 
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300" 
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300"
                      }`}
                    >
                      🍃 Eco Mode {ecoMode && "• ON"}
                    </button>
                    <button 
                      onClick={handleToggleSuperCool}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold transition-all border ${
                        superCool 
                          ? "bg-blue-500/20 border-blue-500/40 text-blue-300" 
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300"
                      }`}
                    >
                      ⚡ SuperCool {superCool && "• ON"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-4">
                  <h4 className="font-bold text-xs text-slate-300 uppercase tracking-widest">
                    🔧 Chẩn đoán logic & Mô phỏng
                  </h4>
                  
                  <button 
                    onClick={runUnitTests} 
                    className="w-full bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/30 font-bold py-2 rounded-xl text-xs transition-all"
                  >
                    🧪 Khởi chạy chẩn đoán kiểm thử hệ thống
                  </button>

                  {testResults && (
                    <div className="space-y-1.5 mt-2 text-[10px] animate-fade-in font-mono">
                      {testResults.map((r, i) => (
                        <div key={i} className="flex justify-between bg-black/20 p-2 rounded border border-white/5">
                          <span className="text-slate-300">{r.name}</span>
                          <span className={r.status === "PASS" ? "text-emerald-400" : "text-red-400 font-bold"}>● {r.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-3 text-xs text-slate-400">
                  <p className="font-bold text-slate-300 mb-1">💡 Hướng dẫn lập trình:</p>
                  <p>• Ứng dụng tích hợp máy chủ Node.js Express & Vite SPA cho phép xử lý AI thông qua khóa bí mật an toàn.</p>
                  <p>• Nhấp vào quả cam 🍊 ở góc dưới để trò chuyện trực tiếp với Gemini AI và phân tích tủ lạnh tức thì.</p>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* FLOATING ORANGE AI ASSISTANT SECTION (Lower Right) */}
      {/* YÊU CẦU: Thêm 1 icon quả cam ở góc dưới bên phải mà khi nhấn vào sẽ tạo ra một khung chat nhỏ liên kết với ai */}
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-4 z-50">
        
        {/* Floating AI Chat Window */}
        {isChatOpen && (
          <div className="w-80 md:w-96 h-[460px] bg-slate-900/80 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-in">
            
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-black uppercase tracking-wide text-white">FreshKeep Super AI 🍊</span>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)} 
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 no-scrollbar">
              {chatMessages.map(msg => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col gap-1 max-w-[85%] ${
                    msg.sender === "user" ? "ml-auto" : "mr-auto"
                  }`}
                >
                  <div 
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === "user" 
                        ? "bg-orange-500 text-white rounded-tr-none" 
                        : "bg-white/10 text-slate-200 rounded-tl-none border border-white/5"
                    }`}
                  >
                    <div className="markdown-content">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}

              {isAiLoading && (
                <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold">
                  <RefreshCw size={13} className="animate-spin text-orange-400" />
                  <span>Siêu AI đang phân tích tủ lạnh của bạn...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Interactive Quick-Action Buttons inside Chat */}
            <div className="px-4 py-2 border-t border-white/5 bg-black/10 flex gap-1 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => handleSendAiPrompt("Hãy phân tích tủ lạnh của tôi, ưu tiên các món sắp hết hạn, tính toán calo chi tiết và lập thực đơn dinh dưỡng cho cả tuần giúp tôi nhé!")}
                className="bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/20 text-[10px] font-bold px-2.5 py-1 rounded-xl whitespace-nowrap"
              >
                📊 Phân tích & Lên thực đơn tuần
              </button>
              <button 
                onClick={() => handleSendAiPrompt("Có món ăn nào sắp hỏng cần nấu khẩn cấp không?")}
                className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px] font-bold px-2.5 py-1 rounded-xl whitespace-nowrap"
              >
                🚨 Món nào sắp hỏng?
              </button>
              <button 
                onClick={() => handleSendAiPrompt("Đề xuất 1 món ăn tối nay dồi dào năng lượng từ tủ lạnh")}
                className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px] font-bold px-2.5 py-1 rounded-xl whitespace-nowrap"
              >
                🍲 Gợi ý bữa tối
              </button>
            </div>

            {/* Chat Input */}
            <div className="p-3 border-t border-white/10 bg-slate-950/40">
              <div className="bg-white/5 border border-white/10 rounded-xl flex items-center px-3 py-2">
                <input 
                  type="text" 
                  placeholder="Hỏi AI về nguyên liệu, calo, thực đơn..." 
                  className="bg-transparent border-none focus:ring-0 text-xs w-full text-white placeholder:text-slate-500 focus:outline-none"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendAiPrompt()}
                  disabled={isAiLoading}
                />
                <button 
                  onClick={() => handleSendAiPrompt()} 
                  className="text-orange-500 hover:text-orange-400"
                  disabled={isAiLoading}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

          </div>
        )}

        {/* The Pulsing Orange Icon Button */}
        <button 
          onClick={() => {
            setIsChatOpen(!isChatOpen);
            // Quick activity toast helper
            if (!isChatOpen) {
              setLiveActivityToast("Đã kích hoạt Trợ lý AI FreshKeep 🍊");
            }
          }}
          className="w-14 h-14 bg-orange-500 hover:bg-orange-600 rounded-2xl shadow-xl shadow-orange-500/40 flex items-center justify-center transition-all group active:scale-95 border border-orange-400/30"
          title="Nhấp để phân tích AI tủ lạnh và lập thực đơn cả tuần"
        >
          <div className="relative">
            {/* Orange fruit stylized icon */}
            <svg className="w-8 h-8 text-white transition-transform group-hover:rotate-12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="#F97316"/>
              <path d="M12 2C12.5 1 14 1 14 1" stroke="#15803D" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="15" cy="9" r="1" fill="white" fillOpacity="0.3"/>
            </svg>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
            </span>
          </div>
        </button>

      </div>

      {/* ADD NEW FOOD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-white/20 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-base text-white">Thêm Thực Phẩm Vào Tủ</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white p-1">✕</button>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFood.name.trim()) return;

                let calculatedExpiry = newFood.expiryDate;
                if (!calculatedExpiry) {
                  const days = ExpiryEngine.getFallbackDays(newFood.name, newFood.category, newFood.compartment);
                  const targetDate = new Date();
                  targetDate.setDate(targetDate.getDate() + days);
                  calculatedExpiry = targetDate.toISOString().split("T")[0];
                }

                addProcessedFoodItem({
                  name: newFood.name,
                  quantity: newFood.quantity || "1 phần",
                  category: newFood.category,
                  compartment: newFood.compartment,
                  expiryDate: calculatedExpiry,
                  isPediatricCritical: newFood.isPediatricCritical,
                  isCustom: FridgyParser.isCustomIngredient(newFood.name)
                });

                setShowAddModal(false);
                setNewFood({ name: "", quantity: "", category: "Thịt & Hải sản", compartment: "Ngăn mát", expiryDate: "", isPediatricCritical: false, isCustom: false });
              }} 
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">TÊN THỰC PHẨM</label>
                <input 
                  type="text" required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-bold"
                  placeholder="Ví dụ: Thịt bò băm, Cá hồi Nauy..."
                  value={newFood.name}
                  onChange={(e) => setNewFood({...newFood, name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">SỐ LƯỢNG</label>
                  <input 
                    type="text" required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-bold"
                    placeholder="Ví dụ: 500g, 3 quả"
                    value={newFood.quantity}
                    onChange={(e) => setNewFood({...newFood, quantity: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">DANH MỤC</label>
                  <select 
                    value={newFood.category}
                    onChange={(e) => setNewFood({...newFood, category: e.target.value})}
                    className="w-full bg-slate-850 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                  >
                    <option value="Thịt & Hải sản">Thịt & Hải sản 🥩</option>
                    <option value="Sữa & Đồ hộp">Sữa & Đồ hộp 🥛</option>
                    <option value="Rau củ & Trái cây">Rau củ & Trái cây 🥦</option>
                    <option value="Đồ khô & Chế biến sẵn">Đồ khô 🥫</option>
                    <option value="Đồ uống">Đồ uống 🍹</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">NGĂN CHỨA</label>
                  <select 
                    value={newFood.compartment}
                    onChange={(e) => setNewFood({...newFood, compartment: e.target.value})}
                    className="w-full bg-slate-850 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                  >
                    <option value="Ngăn mát">Ngăn mát</option>
                    <option value="Ngăn đông">Ngăn đông</option>
                    <option value="Ngăn rau củ">Ngăn rau củ</option>
                    <option value="Ngăn đồ ăn dặm">Ngăn đồ ăn dặm 🍼</option>
                    <option value="Cánh tủ">Cánh tủ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">HẠN DÙNG (Tự tính nếu trống)</label>
                  <input 
                    type="date"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-bold"
                    value={newFood.expiryDate}
                    onChange={(e) => setNewFood({...newFood, expiryDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input 
                  type="checkbox" 
                  id="ped_chk"
                  checked={newFood.isPediatricCritical} 
                  onChange={(e) => setNewFood({...newFood, isPediatricCritical: e.target.checked})}
                  className="w-4 h-4 accent-orange-500 rounded border-white/10"
                />
                <label htmlFor="ped_chk" className="text-[10px] text-orange-400 font-extrabold cursor-pointer select-none">🚨 Cảnh báo đặc biệt (Đồ dùng ăn dặm nhi đồng)</label>
              </div>

              <button 
                type="submit" 
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-2.5 rounded-xl transition-all shadow-lg shadow-orange-500/20"
              >
                Xác nhận bỏ vào tủ lạnh
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BARCODE SCANNER CAMERA MODAL SIMULATOR */}
      {scannerCameraSimulation && (
        <div className="fixed inset-0 bg-black/85 flex flex-col justify-center items-center z-50 p-4 backdrop-blur-md">
          <div className="bg-slate-900 rounded-[2rem] max-w-lg w-full p-6 border border-white/10 shadow-2xl relative overflow-hidden">
            <button 
              onClick={() => setScannerCameraSimulation(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-xs"
            >
              ✕ Đóng Camera
            </button>
            
            <div className="text-center mb-4">
              <h3 className="text-white font-extrabold text-sm flex items-center justify-center gap-2">
                <span className="animate-pulse text-red-500">●</span> Mô phỏng máy ảnh quét Barcode sản phẩm
              </h3>
              <p className="text-slate-400 text-[10px] mt-1">Đưa mã vạch của thực phẩm vào luồng ánh sáng quét màu đỏ</p>
            </div>

            {/* Simulated viewfinder */}
            <div className="relative w-full h-56 bg-black rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-red-500/5 to-transparent"></div>
              <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)] laser-line z-10"></div>
              
              <div className="border border-dashed border-orange-400 w-56 h-28 rounded-lg relative flex flex-col justify-between p-2 z-10">
                <span className="text-[9px] text-orange-400 font-extrabold tracking-widest text-center self-center uppercase animate-pulse">Lấy nét tự động...</span>
                <span className="text-[8px] text-slate-500 font-mono text-center">UPC-A / EAN-13 DECODER</span>
              </div>

              {isScanning && (
                <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center gap-2 z-20">
                  <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-orange-400 text-[10px] font-black animate-pulse">ĐANG TRUY VẤN CƠ SỞ DỮ LIỆU BARCODE...</p>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Chọn mẫu sản phẩm để quét giả lập:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(barcodeDatabase).map(([code, info]) => (
                  <button
                    key={code}
                    disabled={isScanning}
                    onClick={() => startBarcodeScanSimulation(code)}
                    className="bg-white/5 hover:bg-white/10 text-slate-200 p-2 rounded-xl text-left border border-white/10 transition flex flex-col justify-between disabled:opacity-50 min-h-[50px]"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-extrabold text-[11px] truncate">{info.name}</span>
                      <span className="text-[8px] bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded font-bold">{info.compartment}</span>
                    </div>
                    <span className="font-mono text-[9px] text-slate-500">Mã: {code}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STRANGE INGREDIENT WIZARD (AI DETECTED CUSTOM FOODS) */}
      {strangeItemToConfirm && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-white/20 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-center mb-4">
              <span className="text-3xl block mb-2">🧐</span>
              <h3 className="font-extrabold text-base text-white">Xác nhận phương án bảo quản Nguyên liệu lạ</h3>
              <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                Nguyên liệu <strong>"{strangeItemToConfirm.name}"</strong> không thuộc danh mục chuẩn. Hãy cấu hình để AI đưa ra lời khuyên chính xác nhất:
              </p>
            </div>
            
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">NGĂN TRỮ CHỈ ĐỊNH</label>
                <div className="grid grid-cols-2 gap-2">
                  {["Ngăn mát", "Ngăn đông", "Cánh tủ", "Ngăn đồ ăn dặm", "Ngăn rau củ"].map(comp => (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => setStrangeItemToConfirm({...strangeItemToConfirm, compartment: comp})}
                      className={`py-2 px-3 text-[10px] font-bold rounded-xl border transition-all ${strangeItemToConfirm.compartment === comp ? "bg-orange-500/20 border-orange-500/40 text-orange-300 shadow-sm" : "bg-white/5 border-white/5 text-slate-400"}`}
                    >
                      {comp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">THỜI HẠN BẢO QUẢN THIẾT LẬP</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { days: 3, label: "3 ngày (Ngắn)" },
                    { days: 7, label: "7 ngày (Chuẩn)" },
                    { days: 30, label: "30 ngày (Trữ đông)" }
                  ].map(opt => {
                    const targetDate = new Date();
                    targetDate.setDate(targetDate.getDate() + opt.days);
                    const dateString = targetDate.toISOString().split("T")[0];

                    return (
                      <button
                        key={opt.days}
                        type="button"
                        onClick={() => setStrangeItemToConfirm({...strangeItemToConfirm, expiryDate: dateString})}
                        className={`py-2 px-1 text-[9px] font-bold rounded-xl border transition-all ${strangeItemToConfirm.expiryDate === dateString ? "bg-orange-500/20 border-orange-500/40 text-orange-300 shadow-sm" : "bg-white/5 border-white/5 text-slate-400"}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/5 pt-3">
                <label className="block text-[10px] font-bold text-orange-400 mb-1">💡 Đề xuất món ăn sáng tạo cùng AI:</label>
                <div className="space-y-1.5 bg-white/5 p-3 rounded-xl border border-white/5 leading-relaxed text-[11px] text-slate-300">
                  {RecipeEngine.generateForCustomIngredient(strangeItemToConfirm.name).slice(0, 1).map((recipe, rIdx) => (
                    <div key={rIdx}>
                      <p className="font-extrabold text-orange-300">✦ {recipe.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{recipe.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-4">
                <button 
                  type="button"
                  onClick={() => setStrangeItemToConfirm(null)}
                  className="w-full bg-white/5 hover:bg-white/10 text-slate-400 font-bold py-2 rounded-xl"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    const exp = new Date(strangeItemToConfirm.expiryDate);
                    exp.setHours(0,0,0,0);
                    const diff = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

                    handleConfirmStrangeIngredient(
                      strangeItemToConfirm.compartment,
                      diff > 0 ? diff : 5,
                      strangeItemToConfirm.isPediatricCritical || false
                    );
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-2 rounded-xl shadow-md"
                >
                  Xác nhận cất tủ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
