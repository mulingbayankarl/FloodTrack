import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  TextInput,
  SafeAreaView,
  useWindowDimensions,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type Message = {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "resident" | "responder";
  text: string;
  timestamp: string;
};

type ChatConversation = {
  id: string;
  responderName: string;
  responderAvatar?: string;
  reportRef: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  status: "active" | "resolved";
  messages: Message[];
};

const RESIDENT_ID = "resident-1";

const MOCK_CONVERSATIONS: ChatConversation[] = [
  {
    id: "chat-1",
    responderName: "Capt. Rivera",
    reportRef: "FR-2026-00412",
    lastMessage: "We have dispatched a team to your area. Please stay on the second floor.",
    lastTimestamp: "2 min ago",
    unreadCount: 3,
    status: "active",
    messages: [
      {
        id: "m1",
        senderId: "responder-1",
        senderName: "Capt. Rivera",
        senderRole: "responder",
        text: "Good evening! I see your flood report for Brgy. San Isidro. Can you confirm your current location?",
        timestamp: "8:02 PM",
      },
      {
        id: "m2",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "Yes, we are at 23 Rizal Street, Brgy. San Isidro. The water is already knee-deep on the ground floor.",
        timestamp: "8:03 PM",
      },
      {
        id: "m3",
        senderId: "responder-1",
        senderName: "Capt. Rivera",
        senderRole: "responder",
        text: "Understood. How many people are in the house right now?",
        timestamp: "8:04 PM",
      },
      {
        id: "m4",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "There are 5 of us — 2 elderly and 1 child. We moved to the second floor already.",
        timestamp: "8:05 PM",
      },
      {
        id: "m5",
        senderId: "responder-1",
        senderName: "Capt. Rivera",
        senderRole: "responder",
        text: "Good thinking. Please keep the elderly and child away from the stairs. The flood is expected to rise slightly within the hour.",
        timestamp: "8:07 PM",
      },
      {
        id: "m6",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "Is the rescue team coming? We are running low on drinking water.",
        timestamp: "8:09 PM",
      },
      {
        id: "m7",
        senderId: "responder-1",
        senderName: "Capt. Rivera",
        senderRole: "responder",
        text: "We have dispatched a team to your area. Please stay on the second floor.",
        timestamp: "8:11 PM",
      },
    ],
  },
  {
    id: "chat-2",
    responderName: "Municipal DRMO",
    reportRef: "FR-2026-00408",
    lastMessage: "Relief goods will be distributed at Brgy. Hall tomorrow morning.",
    lastTimestamp: "28 min ago",
    unreadCount: 1,
    status: "active",
    messages: [
      {
        id: "m1",
        senderId: "responder-2",
        senderName: "Municipal DRMO",
        senderRole: "responder",
        text: "We have received your request for relief supplies. Can you tell us how many households are affected in your street?",
        timestamp: "7:30 PM",
      },
      {
        id: "m2",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "About 8 households on Rizal Street. All of us are displaced from the ground floor.",
        timestamp: "7:32 PM",
      },
      {
        id: "m3",
        senderId: "responder-2",
        senderName: "Municipal DRMO",
        senderRole: "responder",
        text: "Relief goods will be distributed at Brgy. Hall tomorrow morning.",
        timestamp: "7:34 PM",
      },
    ],
  },
  {
    id: "chat-3",
    responderName: "Brgy. Captain Santos",
    reportRef: "FR-2026-00401",
    lastMessage: "Evacuation center at the gymnasium is now open. Bring your essentials.",
    lastTimestamp: "1 hr ago",
    unreadCount: 0,
    status: "active",
    messages: [
      {
        id: "m1",
        senderId: "responder-3",
        senderName: "Brgy. Captain Santos",
        senderRole: "responder",
        text: "Hello! The barangay is coordinating evacuations. Are you safe where you are?",
        timestamp: "6:45 PM",
      },
      {
        id: "m2",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "We are safe for now on the upper floor, but the water is still rising.",
        timestamp: "6:47 PM",
      },
      {
        id: "m3",
        senderId: "responder-3",
        senderName: "Brgy. Captain Santos",
        senderRole: "responder",
        text: "Evacuation center at the gymnasium is now open. Bring your essentials.",
        timestamp: "6:50 PM",
      },
    ],
  },
  {
    id: "chat-4",
    responderName: "Engr. Dela Cruz",
    reportRef: "FR-2026-00389",
    lastMessage: "The drainage issue has been logged for priority repair. Thank you for reporting.",
    lastTimestamp: "Yesterday",
    unreadCount: 0,
    status: "resolved",
    messages: [
      {
        id: "m1",
        senderId: RESIDENT_ID,
        senderName: "You",
        senderRole: "resident",
        text: "The drainage on our street is completely blocked. Water is backing up into our property.",
        timestamp: "Yesterday 3:10 PM",
      },
      {
        id: "m2",
        senderId: "responder-4",
        senderName: "Engr. Dela Cruz",
        senderRole: "responder",
        text: "Thank you for the report. I will schedule an inspection of the drainage system.",
        timestamp: "Yesterday 3:25 PM",
      },
      {
        id: "m3",
        senderId: "responder-4",
        senderName: "Engr. Dela Cruz",
        senderRole: "responder",
        text: "The drainage issue has been logged for priority repair. Thank you for reporting.",
        timestamp: "Yesterday 4:00 PM",
      },
    ],
  },
];

const AvatarPlaceholder = ({ size = 44 }: { size?: number }) => {
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Ionicons name="person" size={size * 0.5} color="#FFFFFF" />
    </View>
  );
};

const UnreadBadge = ({ count }: { count: number }) => {
  if (count <= 0) return null;
  return (
    <View style={styles.unreadBadge}>
      <Text style={styles.unreadText}>{count > 99 ? "99+" : count}</Text>
    </View>
  );
};

const StatusTag = ({ status }: { status: "active" | "resolved" }) => {
  const isResolved = status === "resolved";
  return (
    <View
      style={[
        styles.statusTag,
        { backgroundColor: isResolved ? "#D1FAE5" : "#DBEAFE" },
      ]}
    >
      <View
        style={[
          styles.statusDot,
          { backgroundColor: isResolved ? "#059669" : "#2563EB" },
        ]}
      />
      <Text
        style={[
          styles.statusText,
          { color: isResolved ? "#059669" : "#2563EB" },
        ]}
      >
        {isResolved ? "Resolved" : "Active"}
      </Text>
    </View>
  );
};

export default function ChatScreen() {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 380;

  const [conversations, setConversations] =
    useState<ChatConversation[]>(MOCK_CONVERSATIONS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const activeChat = conversations.find((c) => c.id === activeChatId);

  const scrollToBottom = useCallback(
    (animated = true) => {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated });
      }, 100);
    },
    []
  );

  useEffect(() => {
    if (activeChat) {
      scrollToBottom(false);
    }
  }, [activeChatId, scrollToBottom, activeChat]);

  useEffect(() => {
    if (activeChat && activeChat.status === "active") {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [activeChatId, activeChat]);

  const handleOpenChat = (chatId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
    setActiveChatId(chatId);
  };

  const handleBack = () => {
    setActiveChatId(null);
  };

  const handleSend = () => {
    if (!inputText.trim() || !activeChatId) return;

    const newMessage: Message = {
      id: `m-${Date.now()}`,
      senderId: RESIDENT_ID,
      senderName: "You",
      senderRole: "resident",
      text: inputText.trim(),
      timestamp: "Just now",
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeChatId) return c;
        return {
          ...c,
          messages: [...c.messages, newMessage],
          lastMessage: newMessage.text,
          lastTimestamp: "Just now",
        };
      })
    );

    setInputText("");
    scrollToBottom();
  };

  const renderChatListItem = ({ item }: { item: ChatConversation }) => (
    <TouchableOpacity
      style={[styles.chatCard, { opacity: item.status === "resolved" ? 0.75 : 1 }]}
      activeOpacity={0.7}
      onPress={() => handleOpenChat(item.id)}
    >
      <View style={styles.chatCardLeft}>
        <AvatarPlaceholder />
        <View style={styles.chatCardInfo}>
          <View style={styles.chatCardTopRow}>
            <Text
              style={styles.responderName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.responderName}
            </Text>
            <Text style={styles.chatTimestamp}>{item.lastTimestamp}</Text>
          </View>
          <View style={styles.reportRefRow}>
            <View style={styles.reportRefTag}>
              <Ionicons name="document-text-outline" size={10} color="#64748B" />
              <Text style={styles.reportRefText}>{item.reportRef}</Text>
            </View>
            <StatusTag status={item.status} />
          </View>
          <View style={styles.chatCardBottomRow}>
            <Text
              style={[
                styles.lastMessage,
                item.unreadCount > 0 && styles.lastMessageUnread,
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.lastMessage}
            </Text>
            <UnreadBadge count={item.unreadCount} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (activeChat) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F766E" />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {activeChat.responderName}
              </Text>
              <View style={styles.headerSubtitleRow}>
                <View
                  style={[
                    styles.headerStatusDot,
                    {
                      backgroundColor:
                        activeChat.status === "resolved" ? "#059669" : "#34D399",
                    },
                  ]}
                />
                <Text style={styles.headerSubtitle}>
                  {activeChat.status === "resolved" ? "Resolved" : "Online"}
                </Text>
                <Text style={styles.headerDivider}>|</Text>
                <Text style={styles.headerReportRef}>{activeChat.reportRef}</Text>
              </View>
            </View>
            <View style={styles.headerRight} />
          </View>

          {activeChat.status === "resolved" && (
            <View style={styles.resolvedBanner}>
              <Ionicons name="checkmark-circle" size={18} color="#059669" />
              <Text style={styles.resolvedBannerText}>
                This report has been resolved. Chat is now read-only.
              </Text>
            </View>
          )}

          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollToBottom(false)}
          >
            <View style={styles.chatDateDivider}>
              <View style={styles.dateDividerLine} />
              <Text style={styles.dateDividerText}>Today</Text>
              <View style={styles.dateDividerLine} />
            </View>

            {activeChat.messages.map((msg) => {
              const isResident = msg.senderRole === "resident";
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageRow,
                    isResident ? styles.messageRowResident : styles.messageRowResponder,
                  ]}
                >
                  {!isResident && (
                    <View style={styles.messageAvatarSmall}>
                      <Ionicons name="shield-checkmark" size={14} color="#0F766E" />
                    </View>
                  )}
                  <View
                    style={[
                      styles.messageBubble,
                      isResident ? styles.bubbleResident : styles.bubbleResponder,
                    ]}
                  >
                    {!isResident && (
                      <Text style={styles.senderRoleLabel}>{msg.senderName}</Text>
                    )}
                    <Text
                      style={[
                        styles.messageText,
                        isResident ? styles.messageTextResident : styles.messageTextResponder,
                      ]}
                    >
                      {msg.text}
                    </Text>
                    <Text
                      style={[
                        styles.messageTime,
                        isResident ? styles.messageTimeResident : styles.messageTimeResponder,
                      ]}
                    >
                      {msg.timestamp}
                    </Text>
                  </View>
                </View>
              );
            })}

            {isTyping && activeChat.status === "active" && (
              <View style={styles.typingRow}>
                <View style={styles.messageAvatarSmall}>
                  <Ionicons name="shield-checkmark" size={14} color="#0F766E" />
                </View>
                <View style={styles.typingBubble}>
                  <View style={styles.typingDotsRow}>
                    <View style={[styles.typingDot, styles.typingDot1]} />
                    <View style={[styles.typingDot, styles.typingDot2]} />
                    <View style={[styles.typingDot, styles.typingDot3]} />
                  </View>
                  <Text style={styles.typingLabel}>{activeChat.responderName} is typing...</Text>
                </View>
              </View>
            )}

            <View style={{ height: 10 }} />
          </ScrollView>

          {activeChat.status === "active" ? (
            <View style={styles.inputBar}>
              <TextInput
                style={[styles.inputField, { maxWidth: isSmallScreen ? "72%" : "80%" }]}
                placeholder="Type your message..."
                placeholderTextColor="#94A3B8"
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  { opacity: inputText.trim() ? 1 : 0.4 },
                ]}
                activeOpacity={0.7}
                onPress={handleSend}
                disabled={!inputText.trim()}
              >
                <Ionicons name="send" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.disabledInputBar}>
              <Ionicons name="lock-closed" size={16} color="#94A3B8" />
              <Text style={styles.disabledInputText}>
                This conversation has been resolved
              </Text>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F766E" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Chat</Text>
          <View style={styles.headerSubtitleRow}>
            <View style={[styles.headerStatusDot, { backgroundColor: "#34D399" }]} />
            <Text style={styles.headerSubtitle}>Online</Text>
          </View>
        </View>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.listContainer}>
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          renderItem={renderChatListItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={56} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No conversations yet</Text>
              <Text style={styles.emptySubtitle}>
                Start a chat from your flood report to reach a responder.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0F766E",
    paddingHorizontal: 16,
    paddingVertical: 14,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  backButton: {
    marginTop: 34,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerSubtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 30,
  },
  headerStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
  },
  headerDivider: {
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    marginHorizontal: 6,
  },
  headerReportRef: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  headerRight: {
    width: 36,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  chatCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  chatCardLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatar: {
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    marginTop: 20,
  },
  chatCardInfo: {
    flex: 1,
  },
  chatCardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  responderName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172033",
    flex: 1,
    marginRight: 8,
  },
  chatTimestamp: {
    fontSize: 11,
    color: "#94A3B8",
  },
  reportRefRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    flexWrap: "wrap",
    gap: 6,
  },
  reportRefTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 3,
  },
  reportRefText: {
    fontSize: 10,
    color: "#64748B",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  statusTag: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 3,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "600",
  },
  chatCardBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    fontSize: 13,
    color: "#94A3B8",
    flex: 1,
    marginRight: 8,
  },
  lastMessageUnread: {
    color: "#172033",
    fontWeight: "600",
  },
  unreadBadge: {
    backgroundColor: "#DC2626",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  messagesContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  chatDateDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  dateDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dateDividerText: {
    fontSize: 11,
    color: "#94A3B8",
    marginHorizontal: 10,
    fontWeight: "500",
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "flex-end",
  },
  messageRowResident: {
    justifyContent: "flex-end",
  },
  messageRowResponder: {
    justifyContent: "flex-start",
  },
  messageAvatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: "78%",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleResident: {
    backgroundColor: "#0F766E",
    borderBottomRightRadius: 4,
  },
  bubbleResponder: {
    backgroundColor: "#E2E8F0",
    borderBottomLeftRadius: 4,
  },
  senderRoleLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0F766E",
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextResident: {
    color: "#FFFFFF",
  },
  messageTextResponder: {
    color: "#172033",
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  messageTimeResident: {
    color: "rgba(255,255,255,0.7)",
  },
  messageTimeResponder: {
    color: "#94A3B8",
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  typingBubble: {
    backgroundColor: "#E2E8F0",
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  typingDotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#94A3B8",
  },
  typingDot1: {
    opacity: 0.4,
  },
  typingDot2: {
    opacity: 0.6,
  },
  typingDot3: {
    opacity: 0.9,
  },
  typingLabel: {
    fontSize: 11,
    color: "#64748B",
    fontStyle: "italic",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 3,
    borderTopColor: "#E2E8F0",
    gap: 10,
  },
  inputField: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#172033",
    maxHeight: 100,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  disabledInputBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#F8FAFC",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 8,
  },
  disabledInputText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  resolvedBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#D1FAE5",
  },
  resolvedBannerText: {
    fontSize: 13,
    color: "#059669",
    fontWeight: "500",
    flex: 1,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#172033",
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 20,
  },
});
